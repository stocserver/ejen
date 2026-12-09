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
  contact: {
    inquirySubject: "Inquiry from e-jen.com",
    inquiryBody: "Hello EJEN,\n\nI am interested in:\n\nCompany:\nCountry:\nPhone:\n",
  },
};

export type Dictionary = typeof en;
