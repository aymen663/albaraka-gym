export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://albaraka-gym.vercel.app"
).replace(/\/+$/, "");

export const SITE_NAME = "ALbaraka GYM";

export const SITE_TITLE =
  "ALbaraka GYM | Salle de Sport & Salle de Musculation Sidi Alouane";

export const SITE_SOCIAL_TITLE =
  "ALbaraka GYM — Salle de Sport Sidi Alouane | Fitness Mahdia Tunisia";

export const SITE_DESCRIPTION =
  "ALbaraka GYM — Salle de sport et salle de musculation Sidi Alouane (Cité Dar Chaabane 5190). Gym Sidi Alouane & fitness Mahdia Tunisia : musculation, cardio, CrossFit.";

export const SITE_KEYWORDS = [
  "ALbaraka GYM",
  "Salle de sport Sidi Alouane",
  "Salle de musculation Sidi Alouane",
  "Gym Sidi Alouane",
  "Fitness Mahdia Tunisia",
  "Al Baraka Gym",
  "salle de gym Sidi Alouane",
  "musculation Mahdia",
  "salle de sport Mahdia",
  "CrossFit Sidi Alouane",
  "cardio training Tunisia",
  "coaching personnel Sidi Alouane",
  "Cité Dar Chaabane 5190",
];

export const BUSINESS_INFO = {
  name: SITE_NAME,
  alternateName: [
    "Al Baraka Gym",
    "ALbaraka GYM Sidi Alouane",
    "Salle de sport ALbaraka GYM",
  ],
  category: "Salle de sport",
  streetAddress: "Cité Dar Chaabane",
  addressLocality: "Sidi Alouane",
  addressRegion: "Mahdia",
  postalCode: "5190",
  addressCountry: "TN",
  isoRegion: "TN-53",
  plusCode: "9W8W+F9 Sidi Alouane",
  plusCodeFull: "8F7G9W8W+F9",
  latitude: 35.366187,
  longitude: 10.945938,
  telephone: "+21653260324",
  telephoneDisplay: "+216 53 260 324",
  localPhoneDisplay: "53 260 324",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=ALbaraka+GYM+9W8W%2BF9+Sidi+Alouane+5190",
  priceRange: "50 DT / month",
  currenciesAccepted: "TND",
  openingDaysSchema: [
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ],
  opens: "10:00",
  closes: "21:00",
  hoursSummary: "Tue–Sun · 10:00 – 21:00",
  openingHoursList: [
    { days: "Monday", hours: "Closed", closed: true },
    { days: "Tuesday – Sunday", hours: "10:00 – 21:00", closed: false },
  ],
} as const;

export const NOINDEX_ROBOTS = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
} as const;

export function getStructuredData() {
  const gymId = `${SITE_URL}/#gym`;
  const websiteId = `${SITE_URL}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": [
          "ExerciseGym",
          "SportsActivityLocation",
          "HealthAndBeautyBusiness",
        ],
        "@id": gymId,
        name: BUSINESS_INFO.name,
        alternateName: [...BUSINESS_INFO.alternateName],
        description: SITE_DESCRIPTION,
        keywords:
          "ALbaraka GYM, Salle de sport Sidi Alouane, Salle de musculation Sidi Alouane, Gym Sidi Alouane, Fitness Mahdia Tunisia",
        knowsLanguage: ["fr", "ar", "en"],
        url: SITE_URL,
        image: [
          `${SITE_URL}/images/hero-gym.jpg`,
          `${SITE_URL}/images/program-bodybuilding.jpg`,
          `${SITE_URL}/images/program-cardio.jpg`,
          `${SITE_URL}/images/program-crossfit.jpg`,
        ],
        telephone: BUSINESS_INFO.telephone,
        priceRange: BUSINESS_INFO.priceRange,
        currenciesAccepted: BUSINESS_INFO.currenciesAccepted,
        hasMap: BUSINESS_INFO.mapsUrl,
        sameAs: [BUSINESS_INFO.mapsUrl],
        address: {
          "@type": "PostalAddress",
          streetAddress: BUSINESS_INFO.streetAddress,
          addressLocality: BUSINESS_INFO.addressLocality,
          addressRegion: BUSINESS_INFO.addressRegion,
          postalCode: BUSINESS_INFO.postalCode,
          addressCountry: BUSINESS_INFO.addressCountry,
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: BUSINESS_INFO.latitude,
          longitude: BUSINESS_INFO.longitude,
        },
        areaServed: [
          { "@type": "City", name: "Sidi Alouane" },
          { "@type": "AdministrativeArea", name: "Mahdia" },
          { "@type": "Country", name: "Tunisia" },
        ],
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [...BUSINESS_INFO.openingDaysSchema],
            opens: BUSINESS_INFO.opens,
            closes: BUSINESS_INFO.closes,
          },
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Training Programs & Memberships",
          itemListElement: [
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Bodybuilding & Hypertrophy Training",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Cardio & Metabolic Conditioning",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "CrossFit & Olympic Weightlifting",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "1-on-1 Personal Training",
              },
            },
          ],
        },
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_URL,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: ["en", "fr-TN"],
        publisher: {
          "@id": gymId,
        },
      },
    ],
  };
}
