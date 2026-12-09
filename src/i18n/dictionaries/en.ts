// English is the reference dictionary: vi.ts and zh-TW.ts must match its shape exactly.
export const en = {
  nav: {
    home: "Home",
    brands: "Brands",
    about: "About",
    contact: "Contact",
    menu: "Menu",
    close: "Close",
    language: "Language",
  },
  cta: {
    inquiry: "Send an inquiry",
  },
  footer: {
    tagline: "Spirits and food brand agent in Vietnam, serving domestic distribution and export.",
    pages: "Explore",
    responsible: "Please drink responsibly. Not for sale to persons under 18.",
    rights: "All rights reserved.",
  },
  ageGate: {
    title: "Welcome to EJEN",
    question: "Are you 18 or older?",
    yes: "Yes, I am 18+",
    no: "No",
    denied: "Sorry, you must be of legal drinking age to visit this site.",
    note: "By entering, you confirm you are of legal drinking age in your country.",
  },
  meta: {
    home: {
      title: "EJEN | Spirits & Food Brand Agent in Vietnam",
      description:
        "EJEN represents spirits and food brands in Vietnam, including SPEY Single Malt Scotch Whisky, with domestic distribution and export services.",
    },
    brands: {
      title: "Our Brands | EJEN",
      description:
        "Spirits and food brands represented by EJEN in Vietnam: SPEY Single Malt Scotch Whisky, plus beverages, snacks, frozen and packaged food.",
    },
  },
  brands: {
    heroEyebrow: "Our brands",
    heroTitle: "Brands we represent",
    heroText: "Spirits and food for trade customers in Vietnam and abroad.",
    spiritsEyebrow: "Spirits",
    spiritsTitle: "Spirits agency",
    foodEyebrow: "Food & beverage",
    foodTitle: "Food agency",
    foodText: "We supply food and beverage products in four categories. Contact us for current availability.",
    inquire: "Inquire",
  },
  foodCategories: {
    beverages: { title: "Beverages", description: "Juices, tea, coffee and soft drinks." },
    snacks: { title: "Snacks", description: "Chips, nuts and sweet treats." },
    frozenFood: { title: "Frozen food", description: "Frozen meat, seafood and vegetables." },
    packagedFood: { title: "Packaged food", description: "Instant food and canned goods." },
  },
  home: {
    heroEyebrow: "EJEN Company Limited · Ho Chi Minh City",
    heroTitle: "Your partner for spirits and food brands in Vietnam",
    heroSubtitle:
      "We represent spirits and food brands in Vietnam, supplying trade and food-service customers and supporting export.",
    heroBrandsCta: "View our brands",
    heroFacts: [
      { label: "Agency", value: "Spirits · Food" },
      { label: "Offices", value: "Ho Chi Minh City · Taichung" },
      { label: "Sales", value: "Domestic · Export" },
    ],
    pillarsEyebrow: "What we do",
    pillarsTitle: "Two areas of agency",
    pillars: [
      {
        title: "Spirits agency",
        text: "Imported spirits represented in Vietnam, starting with SPEY Single Malt Scotch Whisky.",
      },
      {
        title: "Food agency",
        text: "Beverages, snacks, frozen and packaged food for trade customers in Vietnam and abroad.",
      },
    ],
    featuredEyebrow: "Featured brand",
    featuredCta: "Ask about SPEY",
    originLabel: "Origin",
    kindLabel: "Category",
    servicesEyebrow: "Domestic & export",
    servicesTitle: "One partner for selling in Vietnam and abroad",
    services: [
      {
        title: "Domestic sales in Vietnam",
        text: "We supply retailers, distributors and food-service customers in Vietnam with the brands we represent.",
      },
      {
        title: "Export",
        text: "We supply overseas buyers and support them through the export process.",
      },
    ],
    whyEyebrow: "Why EJEN",
    whyTitle: "Why work with EJEN",
    why: [
      {
        title: "Offices in Vietnam and Taiwan",
        text: "Teams in Ho Chi Minh City and Taichung, working with you in Vietnamese, Chinese or English.",
      },
      {
        title: "Local channel knowledge",
        text: "We know the Vietnamese market and its trade and food-service channels.",
      },
      {
        title: "Domestic and export in one place",
        text: "One contact for selling in Vietnam and for shipping abroad.",
      },
    ],
    closingTitle: "Looking for a supplier in Vietnam?",
    closingText: "Tell us what you need and we will get back to you with options.",
  },
  contact: {
    inquirySubject: "Inquiry from e-jen.com",
    inquiryBody: "Hello EJEN,\n\nI am interested in:\n\nCompany:\nCountry:\nPhone:\n",
  },
};

export type Dictionary = typeof en;
