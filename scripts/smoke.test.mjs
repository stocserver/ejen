// HTTP smoke tests against a running production server.
// Usage: BASE_URL=http://localhost:3100 npm run test:smoke  (default BASE_URL shown)
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const BASE_URL = (process.env.BASE_URL || "http://localhost:3100").replace(/\/$/, "");

function get(path, init = {}) {
  return fetch(BASE_URL + path, { redirect: "manual", ...init });
}

async function html(path) {
  const res = await get(path);
  assert.equal(res.status, 200, `${path} should return 200`);
  return res.text();
}

const LOCALES = [
  ["", "en"],
  ["/vi", "vi"],
  ["/zh-TW", "zh-TW"],
];

describe("routing", () => {
  it("health endpoint responds", async () => {
    const res = await get("/api/health");
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
  });

  for (const [prefix, locale] of LOCALES) {
    it(`sets <html lang="${locale}"> on ${prefix || "/"}`, async () => {
      const body = await html(prefix || "/");
      assert.match(body, new RegExp(`<html lang="${locale}"`));
    });
  }

  it("detects Vietnamese browsers on /", async () => {
    const res = await get("/", { headers: { "accept-language": "vi" } });
    assert.equal(res.status, 307);
    assert.match(res.headers.get("location") || "", /\/vi$/);
  });

  const redirects = [
    ["/products", "/brands"],
    ["/vi/products", "/vi/brands"],
    ["/zh-TW/products", "/zh-TW/brands"],
    ["/clients", "/about"],
    ["/vi/clients", "/vi/about"],
    ["/blog", "/"],
    ["/blog/food-distribution-trends-2024", "/"],
    ["/vi/blog/cold-chain-management-best-practices", "/vi"],
    ["/admin", "/"],
  ];
  for (const [source, target] of redirects) {
    it(`301 ${source} -> ${target}`, async () => {
      const res = await get(source);
      assert.equal(res.status, 301);
      const location = new URL(res.headers.get("location") || "", BASE_URL).pathname;
      assert.equal(location, target);
    });
  }
});
