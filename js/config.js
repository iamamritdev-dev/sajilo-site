/* ==========================================================================
   Sajilo Site — SINGLE SOURCE OF TRUTH
   Change business details and prices here. All pages read from this file.
   ========================================================================== */

const SITE_CONFIG = {
  /* --- Business ---------------------------------------------------------- */
  businessName: "Sajilo Site",
  ownerName: "Amrit KC",
  town: "Chitwan, Nepal",

  /* --- Contact ----------------------------------------------------------- */
  // Full international format, digits only. Nepal = 977.
  whatsappNumber: "9779744546662",
  whatsappDisplay: "+977 9744546662",
  // Replace before publishing:
  email: "sajhasite@gmail.com",

  /* --- Site -------------------------------------------------------------- */
  // Used for canonical / Open Graph / sitemap / robots once deployed.
  domain: "https://your-domain.com.np",

  // Default message pre-filled when someone taps a WhatsApp button.
  // Leave empty ("") to open WhatsApp without text.
  whatsappMessage:
    "Hello Amrit, I saw sajilosite and I am interested in a personal website.",

  /* --- Prices ------------------------------------------------------------ */
  // Edit these strings only. They update on every page automatically.
  prices: {
    personalRegular: "Rs 6,499",
    personalLaunch: "Rs 4,999",
    personalSavings: "Rs 1,500",
    starterRegular: "Rs 12,499",
    starterLaunch: "Rs 9,999",
    starterSavings: "Rs 2,500",
    professionalRegular: "Rs 21,499",
    professionalLaunch: "Rs 16,999",
    professionalSavings: "Rs 4,500",
    portfolio: "Rs 4,999",
    domainPaperwork: "Free",
    standard: "Rs 9,999",
    popular: "Rs 16,999",
    paidDomain: "Confirm before purchase",
    paidDomainRenewal: "Confirm before purchase",
    edits: "Quoted before work",
    notes: "Quoted before work",
    training: "Quoted before work",
    professional: "Rs 16,999"
  }
};

window.SITE_CONFIG = SITE_CONFIG;
