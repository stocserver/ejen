import type { Localized } from "@/i18n";

export interface Office {
  id: "vietnam" | "taiwan";
  city: Localized;
  contactName: string;
  role: Localized;
  address: string;
  phone: string;
  phoneHref: string;
  email: string;
  mapsUrl: string;
}

const mapsUrl = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

const VIETNAM_ADDRESS = "36/27/48 Bui Tu Toan Street, An Lac Ward, Ho Chi Minh City, Vietnam";
const TAIWAN_ADDRESS = "6F, Sec. 1, Taiwan Blvd., Taichung, Taiwan";

// Vietnam first: it is EJEN's main market and the primary inquiry contact.
export const offices: Office[] = [
  {
    id: "vietnam",
    city: { en: "Ho Chi Minh City, Vietnam", vi: "TP. Hồ Chí Minh, Việt Nam", "zh-TW": "越南 胡志明市" },
    contactName: "Hong Dao Ngo",
    role: { en: "Vice President", vi: "Phó Giám đốc", "zh-TW": "副總經理" },
    address: VIETNAM_ADDRESS,
    phone: "+84 906 151 095",
    phoneHref: "tel:+84906151095",
    email: "hongdaongo@gmail.com",
    mapsUrl: mapsUrl(VIETNAM_ADDRESS),
  },
  {
    id: "taiwan",
    city: { en: "Taichung, Taiwan", vi: "Đài Trung, Đài Loan", "zh-TW": "台灣 台中" },
    contactName: "Ivy Chuang",
    role: { en: "Vice President", vi: "Phó Giám đốc", "zh-TW": "副總經理" },
    address: TAIWAN_ADDRESS,
    phone: "+886 912 621 915",
    phoneHref: "tel:+886912621915",
    email: "poisonivy731@gmail.com",
    mapsUrl: mapsUrl(TAIWAN_ADDRESS),
  },
];
