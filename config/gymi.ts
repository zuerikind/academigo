/**
 * Facts for the Gymi section. Everything about the exam comes from the Canton of
 * Zurich; update `checkedOn` only after re-reading the linked sources.
 * No imports here: tests load this file directly with Node.
 */

const zh = "https://www.zh.ch";
const zapBase = `${zh}/de/bildung/schulen/maturitaetsschule/zentrale-aufnahmepruefung`;
const zapFiles = `${zh}/content/dam/zhweb/bilder-dokumente/themen/bildung/schulen/maturitaetsschulen/zap`;

export const zapSources = {
  langgymnasium: {
    label: "Kanton Zürich: Prüfung für das Langgymnasium",
    en: "Canton of Zurich: long-term Gymnasium exam (German)",
    href: `${zapBase}/pruefung-fuer-das-langgymnasium.html`,
  },
  kurzgymnasium: {
    label: "Kanton Zürich: Prüfung für das Kurzgymnasium",
    en: "Canton of Zurich: short-term Gymnasium exam (German)",
    href: `${zapBase}/pruefung-fuer-das-kurzgymnasium.html`,
  },
  gymnasium: {
    label: "Kanton Zürich: Gymnasium (Dauer und Profile)",
    en: "Canton of Zurich: Gymnasium, duration and profiles (German)",
    href: `${zh}/de/bildung/schulen/maturitaetsschule/gymnasium.html`,
  },
  anforderungenLang: {
    label: "Prüfungsanforderungen ZAP1, gültig ab 2027 (PDF)",
    en: "Exam requirements ZAP1, valid from 2027 (PDF, German)",
    href: `${zapFiles}/pr%C3%BCfungsanforderungen-zap/pruefungsanforderungen_lg_2027.pdf`,
  },
  anforderungenKurz: {
    label: "Prüfungsanforderungen ZAP2, ZAP3 und IMS (PDF)",
    en: "Exam requirements ZAP2, ZAP3 and IMS (PDF, German)",
    href: `${zapFiles}/pr%C3%BCfungsanforderungen-zap/pruefungsanforderungen_zap2_zap3_ims_august2022.pdf`,
  },
  taschenrechner: {
    label: "Erlaubte Taschenrechner an den Aufnahmeprüfungen 2027 (PDF)",
    en: "Permitted calculators for the 2027 entrance exams (PDF, German)",
    href: `${zapFiles}/erlaubte_taschenrechner_zap_2027.pdf`,
  },
  anmeldung: {
    label: "Offizielles Anmeldeportal zur ZAP",
    en: "Official ZAP registration portal (German)",
    href: "https://www.zap.zh.ch/loginto.php?mode=0&lang=",
  },
} as const;

export const zap = {
  checkedOn: "2026-12-03",
  examDate: "Montag, 8. März 2027",
  nextExamDate: "Montag, 6. März 2028",
  registration: "1. Januar bis 10. Februar 2027",
  registrationArts: "1. bis 15. Januar 2027",
  /** Exam day as ISO date; drives the study plan weeks and the review reminder. */
  examDateIso: "2027-03-08",
  examYear: 2027,
  nextExamYear: 2028,
  fee: "CHF 50",
} as const;

/** English wording of the dates above, for the /en pages. */
export const zapEn = {
  examDate: "Monday, 8 March 2027",
  nextExamDate: "Monday, 6 March 2028",
  registration: "1 January to 10 February 2027",
  registrationArts: "1 to 15 January 2027",
  fee: "CHF 50",
} as const;

/** Exam facts in the wording of the given page language. */
export const zapFor = (locale: "de" | "en") => (locale === "en" ? { ...zap, ...zapEn } : zap);

export const lessonMinutes = 50;

/**
 * Central switch for the targets of the math check start buttons. Unset (the
 * default) = the local Academigo check. Set a level only after the external check
 * has been accepted; pages are static, so a change needs a new build.
 */
/** Page of the check that opens first: the English hand-over page on /en, the check itself on /de. */
export const mathCheckEntry = (level: "langgymnasium" | "kurzgymnasium", locale: "de" | "en") =>
  locale === "en" ? { href: `/en/gymi-mathe-check/${level}`, external: false } : mathCheckStart(level);

export function mathCheckStart(level: "langgymnasium" | "kurzgymnasium") {
  // Spelled out so Next can inline the values.
  const target = (
    level === "langgymnasium"
      ? process.env.NEXT_PUBLIC_MATHCHECK_URL_LANGGYMNASIUM
      : process.env.NEXT_PUBLIC_MATHCHECK_URL_KURZGYMNASIUM
  )?.trim();
  if (!target) return { href: `/de/gymi-mathe-check/${level}`, external: false };
  const url = new URL(target); // a typo fails the build instead of shipping a dead button
  if (url.protocol !== "https:") throw new Error(`Math check target for ${level} must be an https URL`);
  return { href: url.href, external: true };
}

/**
 * Mathetogo page offered after the check and on the home page. There is no page
 * per level; this one covers both and says how the platform fits the lessons.
 */
export const mathetogoHref = "https://www.mathetogo.xyz/gymipruefung-zuerich";

export const offers = {
  /**
   * Set to the booking URL once a confirmed Gymi course can be booked.
   * While null, the course page only takes enquiries.
   */
  courseBookingUrl: null as string | null,
};

/** Every line confirmed by the operator; add nothing from the app profile without confirmation. */
export const gymiTutor = {
  name: "Omid Shams",
  profileUrl:
    "https://app.academigo.xyz/de/teachers/a0afbd81-92f3-4e6c-a2e2-fd9889486ec5",
  facts: [
    "Über sechs Jahre Unterricht an zwei Gymivorbereitungsschulen, einzeln und in Gruppen",
    "Master der ETH Zürich in Management, Technology and Economics",
    "Mathematisch-naturwissenschaftliches Gymnasium Rämibühl",
    "Unterrichtet seit über zehn Jahren",
    "Seit über zwei Jahren Vollzeit im Unterricht und im Aufbau des eigenen Nachhilfeangebots",
  ],
  factsEn: [
    "Over six years of teaching at two Gymnasium preparation schools, one-to-one and in groups",
    "Master's degree from ETH Zurich in Management, Technology and Economics",
    "Mathematisch-naturwissenschaftliches Gymnasium Rämibühl",
    "Has been teaching for over ten years",
    "For over two years full-time in teaching and building his own tutoring service",
  ],
};

/** Indexable pages of the Gymi section (used by the sitemap). */
export const gymiPages = [
  { path: "/de/gymivorbereitung-zuerich", updated: "2026-12-03" },
  { path: "/de/gymivorbereitung-zuerich/langgymnasium", updated: "2026-12-03" },
  { path: "/de/gymivorbereitung-zuerich/kurzgymnasium", updated: "2026-12-03" },
  { path: "/de/gymi-mathe-check", updated: "2026-12-04" },
  { path: "/de/gymi-mathe-check/langgymnasium", updated: "2026-12-04" },
  { path: "/de/gymi-mathe-check/kurzgymnasium", updated: "2026-12-04" },
  { path: "/de/gymi-vorbereitungskurs-zuerich", updated: "2026-12-03" },
  { path: "/de/gymi-nachhilfe-zuerich", updated: "2026-12-03" },
  { path: "/de/ratgeber", updated: "2026-12-03" },
];
