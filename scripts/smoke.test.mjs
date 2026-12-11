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

const SHELL_COPY = {
  en: { navBrands: "Brands", responsible: "Please drink responsibly. Not for sale to persons under 18." },
  vi: { navBrands: "Thương hiệu", responsible: "Hãy uống có trách nhiệm. Không bán cho người dưới 18 tuổi." },
  "zh-TW": { navBrands: "代理品牌", responsible: "請理性飲酒，未滿 18 歲禁止飲酒。" },
};

describe("shell", () => {
  for (const [prefix, locale] of LOCALES) {
    it(`renders localized nav and footer on ${prefix || "/"}`, async () => {
      const body = await html(prefix || "/");
      assert.ok(body.includes(SHELL_COPY[locale].navBrands), "nav brands label");
      assert.ok(body.includes(SHELL_COPY[locale].responsible), "responsible-drinking notice");
      assert.ok(body.includes("tel:+84906151095"), "Vietnam office phone link");
    });
  }

  it("language switcher keeps the current page", async () => {
    const body = await html("/vi/about");
    assert.ok(body.includes('href="/zh-TW/about"'), "link to zh-TW about");
    assert.ok(body.includes('href="/about"'), "link to en about");
  });
});

const HERO_TITLE = {
  en: "Your partner for spirits and food brands in Vietnam",
  vi: "Đối tác phân phối rượu và thực phẩm của bạn tại Việt Nam",
  "zh-TW": "您在越南的酒品與食品代理夥伴",
};

describe("home", () => {
  for (const [prefix, locale] of LOCALES) {
    it(`home ${prefix || "/"} shows the positioning, SPEY and SEO links`, async () => {
      const body = await html(prefix || "/");
      assert.ok(body.includes(HERO_TITLE[locale]), "hero title");
      assert.ok(body.includes("SPEY"), "featured brand");
      assert.ok(body.includes(`rel="canonical" href="https://e-jen.com${prefix || "/"}"`), "canonical");
      assert.ok(body.includes('hrefLang="vi" href="https://e-jen.com/vi"') || body.includes('hreflang="vi" href="https://e-jen.com/vi"'), "hreflang vi");
      assert.match(body, /hrefLang="x-default"|hreflang="x-default"/);
      assert.ok(body.includes('"url":"https://e-jen.com"'), "Organization JSON-LD url");
    });
  }
});

const FOOD_TITLES = {
  en: ["Beverages", "Snacks", "Frozen food", "Packaged food"],
  vi: ["Đồ uống", "Đồ ăn vặt", "Thực phẩm đông lạnh", "Thực phẩm đóng gói"],
  "zh-TW": ["飲料", "零食", "冷凍食品", "包裝食品"],
};

describe("brands", () => {
  for (const [prefix, locale] of LOCALES) {
    it(`brands ${prefix}/brands lists SPEY and the food categories`, async () => {
      const body = await html(`${prefix}/brands`);
      assert.ok(body.includes("SPEY"), "SPEY card");
      for (const title of FOOD_TITLES[locale]) assert.ok(body.includes(title), `food category ${title}`);
    });
  }

  it("category photos are web-sized (<= 300 KB)", async () => {
    const { readdirSync, statSync } = await import("node:fs");
    const dir = new URL("../public/images/", import.meta.url);
    const photos = readdirSync(dir).filter((f) => f.endsWith("-category.jpg"));
    assert.equal(photos.length, 4);
    for (const f of photos) assert.ok(statSync(new URL(f, dir)).size <= 307200, `${f} is too large`);
  });
});

const ABOUT_TITLE = { en: "About Us | EJEN", vi: "Giới thiệu | EJEN", "zh-TW": "關於我們｜EJEN" };

const INQUIRY_SUBJECT = {
  vi: "Yêu cầu báo giá từ e-jen.com",
  "zh-TW": "來自 e-jen.com 的詢價",
};

describe("about-contact", () => {
  for (const [prefix, locale] of LOCALES) {
    it(`about ${prefix}/about is localized and names both vice presidents`, async () => {
      const body = await html(`${prefix}/about`);
      const escaped = ABOUT_TITLE[locale].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      assert.match(body, new RegExp(`<title[^>]*>${escaped}</title>`), "localized title");
      assert.ok(body.includes("Hong Dao Ngo"));
      assert.ok(body.includes("Ivy Chuang"));
    });

    it(`contact ${prefix}/contact links phone, email and map`, async () => {
      const body = await html(`${prefix}/contact`);
      assert.ok(body.includes("tel:+886912621915"), "Taiwan phone");
      assert.ok(body.includes("mailto:poisonivy731@gmail.com"), "Taiwan email");
      assert.ok(body.includes("https://www.google.com/maps/search/?api=1&amp;query=36%2F27%2F48"), "Vietnam map link");
    });
  }

  for (const [prefix, locale] of LOCALES.filter(([, l]) => l !== "en")) {
    it(`inquiry mailto on ${prefix}/contact is percent-encoded`, async () => {
      const body = await html(`${prefix}/contact`);
      const match = body.match(/href="(mailto:hongdaongo@gmail\.com\?[^"]+)"/);
      assert.ok(match, "inquiry mailto link present");
      const href = match[1].replaceAll("&amp;", "&");
      assert.match(href, /^[\x21-\x7e]+$/, "only printable ASCII");
      const subject = new URLSearchParams(href.split("?")[1]).get("subject");
      assert.equal(subject, INQUIRY_SUBJECT[locale]);
    });
  }
});

const PAGES = ["/", "/brands", "/about", "/contact"];

describe("site", () => {
  for (const [prefix, locale] of LOCALES) {
    for (const page of PAGES) {
      const path = page === "/" ? prefix || "/" : `${prefix}${page}`;
      it(`${path} is localized, canonical, and free of stale claims`, async () => {
        const body = await html(path);
        assert.match(body, new RegExp(`<html lang="${locale}"`));
        assert.ok(body.includes('rel="canonical" href="https://e-jen.com'), "canonical link");
        assert.doesNotMatch(body, /(?<![-\w])ejen\.com/i, "wrong domain ejen.com");
        assert.doesNotMatch(body, /North America/i, "stale market claim");
      });
    }
  }

  it("sitemap.xml lists all 12 localized pages", async () => {
    const res = await get("/sitemap.xml");
    assert.equal(res.status, 200);
    const locs = (await res.text()).match(/<loc>[^<]+<\/loc>/g) || [];
    assert.equal(locs.length, 12);
    for (const loc of locs) assert.match(loc, /^<loc>https:\/\/e-jen\.com\//);
  });

  it("robots.txt points to the sitemap", async () => {
    const res = await get("/robots.txt");
    assert.equal(res.status, 200);
    assert.ok((await res.text()).includes("Sitemap: https://e-jen.com/sitemap.xml"));
  });
});

describe("copy rules", () => {
  it("zh-TW spirits copy is informational, not promotional (no 首推)", async () => {
    for (const page of PAGES) {
      const body = await html(page === "/" ? "/zh-TW" : `/zh-TW${page}`);
      assert.ok(!body.includes("首推"), `${page} contains 首推`);
    }
  });

  it("frozen category keeps the original scope (meals, vegetables, seafood; no meat claim)", async () => {
    const en = await html("/brands");
    assert.ok(en.includes("Frozen meals, vegetables and seafood."));
    assert.doesNotMatch(en, /frozen meat/i);
    assert.ok(!(await html("/vi/brands")).includes("Thịt, hải sản"), "vi meat claim");
    assert.ok(!(await html("/zh-TW/brands")).includes("冷凍肉品"), "zh-TW meat claim");
  });
});

describe("no age gate", () => {
  it("pages ship no age-confirmation code", async () => {
    const body = await html("/");
    const scripts = [...body.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(scripts.length > 0, "page loads scripts");
    for (const src of scripts) {
      const js = await (await fetch(new URL(src, BASE_URL))).text();
      assert.ok(!js.includes("ejen-age-verified"), `${src} still contains the age gate`);
    }
  });
});

const STORY = {
  en: {
    title: "The SPEY story: from barley to Vietnam",
    scenes: ["Barley", "Malting and fermenting", "Copper pot stills", "Oak casks", "SPEY", "To Vietnam"],
    cta: "Ask about SPEY",
  },
  vi: {
    title: "Câu chuyện SPEY: từ lúa mạch đến Việt Nam",
    scenes: ["Lúa mạch", "Mạch nha và lên men", "Nồi chưng cất bằng đồng", "Thùng gỗ sồi", "SPEY", "Đến Việt Nam"],
    cta: "Hỏi về SPEY",
  },
  "zh-TW": {
    title: "SPEY 的故事：從大麥到越南",
    scenes: ["大麥", "製麥與發酵", "銅製壺式蒸餾器", "橡木桶", "SPEY", "來到越南"],
    cta: "詢問 SPEY",
  },
};

describe("spey story", () => {
  for (const [prefix, locale] of LOCALES) {
    it(`home ${prefix || "/"} tells the SPEY story in six localized, illustrated scenes`, async () => {
      const body = await html(prefix || "/");
      const start = body.indexOf('id="spey-story"');
      assert.ok(start > 0, "story section");
      const section = body.slice(start, body.indexOf("</section>", start));
      assert.ok(section.includes(STORY[locale].title), "story title");
      for (const title of STORY[locale].scenes) assert.ok(section.includes(title), `scene title ${title}`);
      assert.equal((section.match(/data-scene="/g) || []).length, 6, "six illustrated scenes");
      assert.match(section, /<svg[^>]*aria-hidden="true"/, "illustration is decorative");
      assert.ok(section.includes(STORY[locale].cta), "inquiry CTA");
    });
  }
});
