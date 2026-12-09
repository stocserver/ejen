import type { Localized } from "@/i18n";

export interface Brand {
  slug: string;
  name: string;
  category: "spirits" | "food";
  origin: Localized;
  kind: Localized;
  description: Localized;
}

// Facts only: no invented history, product lists, awards or prices (see design spec).
// To add a brand, append a record; spirits brands are listed first on /brands.
export const brands: Brand[] = [
  {
    slug: "spey",
    name: "SPEY",
    category: "spirits",
    origin: { en: "Scotland", vi: "Scotland", "zh-TW": "蘇格蘭" },
    kind: {
      en: "Single Malt Scotch Whisky",
      vi: "Rượu whisky mạch nha đơn Scotland",
      "zh-TW": "蘇格蘭單一麥芽威士忌",
    },
    description: {
      en: "SPEY is a single malt Scotch whisky from Scotland. EJEN is the agent for SPEY in Vietnam.",
      vi: "SPEY là rượu whisky mạch nha đơn đến từ Scotland. EJEN là đại lý của SPEY tại Việt Nam.",
      "zh-TW": "SPEY 是來自蘇格蘭的單一麥芽威士忌，EJEN 為 SPEY 在越南的代理商。",
    },
  },
];

export function featuredBrand(): Brand {
  return brands.find((b) => b.category === "spirits")!;
}
