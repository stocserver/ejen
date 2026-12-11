// Browser tests for the home-page SPEY story, driven through headless Chrome (CDP).
// Usage: BASE_URL=http://localhost:3100 npm run test:browser
// Needs Chrome; set CHROME_PATH if it is not in the default Windows location.
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE_URL = (process.env.BASE_URL || "http://localhost:3100").replace(/\/$/, "");
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 9341;
const SCENE_WAIT = 5600; // one scene lasts 5 s

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let chrome;
let profile;
let ws;
let nextId = 1;
const pending = new Map();
const listeners = [];

function send(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
}

async function openPage({ width = 1280, height = 900, mobile = false, reducedMotion = false } = {}) {
  const { browserContextId } = await send("Target.createBrowserContext");
  const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  const errors = [];
  listeners.push((msg) => {
    if (msg.sessionId !== sessionId) return;
    if (msg.method === "Runtime.exceptionThrown") errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
    if (msg.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(msg.params.type))
      errors.push(msg.params.args.map((a) => a.value ?? a.description ?? "").join(" "));
  });
  await s("Page.enable");
  await s("Runtime.enable");
  await s("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile });
  if (reducedMotion) await s("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  const evaluate = async (expression) =>
    (await s("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result.value;
  const goto = async (path) => {
    await s("Page.navigate", { url: BASE_URL + path });
    for (let i = 0; i < 100; i++) {
      await sleep(100);
      if ((await evaluate("document.readyState").catch(() => "")) === "complete") break;
    }
    await sleep(800);
  };
  const close = async () => {
    await send("Target.closeTarget", { targetId });
    await send("Target.disposeBrowserContext", { browserContextId });
  };
  return { evaluate, goto, close, errors };
}

// What a visitor sees: which numbered step is current, what the caption says, what the play control offers.
const STATE = `(() => {
  const root = document.getElementById("spey-story");
  const steps = [...root.querySelectorAll("ol button")];
  const toggle = [...root.querySelectorAll("button")].find((b) => /^(Play|Pause|Replay)/.test(b.getAttribute("aria-label") || ""));
  return {
    step: steps.findIndex((b) => b.getAttribute("aria-current") === "step") + 1,
    steps: steps.length,
    caption: root.querySelector("[aria-live]")?.textContent || "",
    toggle: toggle?.getAttribute("aria-label") || null,
  };
})()`;
const SCROLL_TO_STORY = `document.getElementById("spey-story").querySelector("svg").scrollIntoView({ block: "center" })`;
const click = (selectorExpr) => `(${selectorExpr}).click()`;
const TOGGLE = `[...document.querySelectorAll("#spey-story button")].find((b) => /^(Play|Pause|Replay)/.test(b.getAttribute("aria-label") || ""))`;
const STEP = (n) => `document.querySelectorAll("#spey-story ol button")[${n - 1}]`;

describe("spey story (browser)", { skip: !existsSync(CHROME) && "Chrome not found" }, () => {
  before(async () => {
    profile = mkdtempSync(join(tmpdir(), "ejen-chrome-"));
    chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
    let version;
    for (let i = 0; i < 50 && !version; i++) {
      try {
        version = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json();
      } catch {
        await sleep(200);
      }
    }
    ws = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener("open", r));
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
      } else if (msg.method) for (const l of listeners) l(msg);
    });
  });

  after(() => {
    ws?.close();
    chrome?.kill();
    try {
      rmSync(profile, { recursive: true, force: true });
    } catch {}
  });

  it("waits until it is on screen, then advances to the next scene", async () => {
    const page = await openPage();
    await page.goto("/");
    await sleep(SCENE_WAIT);
    assert.equal((await page.evaluate(STATE)).step, 1, "must not advance while off screen");
    await page.evaluate(SCROLL_TO_STORY);
    await sleep(400);
    const start = await page.evaluate(STATE);
    assert.equal(start.steps, 6);
    assert.equal(start.step, 1);
    assert.equal(start.toggle, "Pause");
    await sleep(SCENE_WAIT);
    const next = await page.evaluate(STATE);
    assert.equal(next.step, 2, "auto-advanced");
    assert.match(next.caption, /Malting and fermenting/);
    await page.close();
  });

  it("pause stops the story, and choosing a scene shows it without resuming", async () => {
    const page = await openPage();
    await page.goto("/");
    await page.evaluate(SCROLL_TO_STORY);
    await sleep(400);
    await page.evaluate(click(TOGGLE));
    await sleep(100);
    assert.equal((await page.evaluate(STATE)).toggle, "Play");
    await sleep(SCENE_WAIT);
    assert.equal((await page.evaluate(STATE)).step, 1, "paused story must not advance");

    await page.evaluate(click(STEP(4)));
    await sleep(100);
    const chosen = await page.evaluate(STATE);
    assert.equal(chosen.step, 4);
    assert.match(chosen.caption, /Oak casks/);
    assert.match(chosen.caption, /at least three years/);
    await sleep(SCENE_WAIT);
    assert.equal((await page.evaluate(STATE)).step, 4, "choosing a scene keeps autoplay off");
    await page.close();
  });

  it("plays through once and stops on the last scene with a replay control", async () => {
    const page = await openPage();
    await page.goto("/");
    await page.evaluate(SCROLL_TO_STORY);
    await page.evaluate(click(STEP(5)));
    await page.evaluate(click(TOGGLE)); // Play from scene 5
    await sleep(SCENE_WAIT);
    assert.equal((await page.evaluate(STATE)).step, 6);
    await sleep(SCENE_WAIT);
    const end = await page.evaluate(STATE);
    assert.equal(end.step, 6, "stops on the last scene");
    assert.equal(end.toggle, "Replay");
    await page.evaluate(click(TOGGLE));
    await sleep(100);
    const replay = await page.evaluate(STATE);
    assert.equal(replay.step, 1);
    assert.equal(replay.toggle, "Pause");
    await page.close();
  });

  it("does not autoplay for visitors who prefer reduced motion", async () => {
    const page = await openPage({ reducedMotion: true });
    await page.goto("/");
    await page.evaluate(SCROLL_TO_STORY);
    await sleep(SCENE_WAIT);
    const state = await page.evaluate(STATE);
    assert.equal(state.step, 1);
    assert.equal(state.toggle, "Play");
    await page.close();
  });

  it("hydrates without console errors in every language", async () => {
    for (const path of ["/", "/vi", "/zh-TW"]) {
      const page = await openPage();
      await page.goto(path);
      await page.evaluate(SCROLL_TO_STORY);
      await sleep(1500);
      assert.deepEqual(page.errors, [], `${path} console errors`);
      await page.close();
    }
  });

  it("fits a 375 px phone screen without sideways scrolling", async () => {
    const page = await openPage({ width: 375, height: 800, mobile: true });
    for (const path of ["/", "/vi", "/zh-TW"]) {
      await page.goto(path);
      const { sw, vw } = await page.evaluate(`({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth })`);
      assert.ok(sw <= vw, `${path} scrollWidth ${sw} > ${vw}`);
    }
    await page.close();
  });
});
