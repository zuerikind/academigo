/**
 * Registry of all Ratgeber articles. Bodies live next to this file as
 * <slug>.tsx. No runtime imports: tests load this file directly with Node.
 */
import type { zapSources } from "../../config/gymi";

export type ArticleMeta = {
  slug: string;
  title: string;
  /** Shorter title for the <title> tag. */
  seoTitle: string;
  description: string;
  topic: "Prüfung" | "Mathematik" | "Planung";
  published: string;
  updated: string;
  /** Date the facts were last compared with the primary sources. */
  checkedOn: string;
  /** Latest date by which the article must be reviewed again. */
  reviewBy: string;
  /** Set to the reviewer's name and date once a subject expert has signed off. */
  expertReview: string | null;
  sources: (keyof typeof zapSources)[];
  cta: { title: string; text: string; href: string; label: string };
  related: string[];
};

const check = {
  title: "Wo steht dein Kind in Mathe?",
  text: "10 Aufgaben je Prüfungsstufe, kostenlos und ohne Konto.",
  href: "/de/gymi-mathe-check",
  label: "Mathe-Check: Stufe wählen",
};

const base = { published: "2026-12-03", updated: "2026-12-03", checkedOn: "2026-12-03", expertReview: null };

export const articles: ArticleMeta[] = [
  {
    ...base,
    // Stable URL without a year: update the content every season.
    slug: "gymipruefung-zuerich-termine",
    title: "Gymiprüfung Zürich 2027: Termine, Anmeldung und Prüfungsablauf",
    seoTitle: "Gymiprüfung Zürich 2027: Termine und Anmeldung",
    description: "Wann ist die Gymiprüfung 2027 in Zürich? Prüfungstag, Anmeldefrist, Gebühr, Zeitplan und Noten für Lang- und Kurzgymnasium mit Links zum Kanton.",
    topic: "Prüfung",
    reviewBy: "2027-01-04",
    sources: ["langgymnasium", "kurzgymnasium", "anmeldung"],
    cta: { title: "Gymivorbereitung bei Academigo", text: "Mathe-Check, Privatunterricht und Stand zum Vorbereitungskurs auf einer Seite.", href: "/de/gymivorbereitung-zuerich", label: "Zur Gymivorbereitung" },
    related: ["langgymnasium-oder-kurzgymnasium", "gymipruefung-mathe-lernplan"],
  },
  {
    ...base,
    slug: "langgymnasium-oder-kurzgymnasium",
    title: "Langgymnasium oder Kurzgymnasium: Was Eltern in Zürich wissen sollten",
    seoTitle: "Langgymnasium oder Kurzgymnasium in Zürich?",
    description: "Lang- oder Kurzgymnasium im Kanton Zürich: Einstieg, Dauer, Prüfung, Noten und Fragen, die bei der Entscheidung helfen.",
    topic: "Prüfung",
    reviewBy: "2027-08-31",
    sources: ["gymnasium", "langgymnasium", "kurzgymnasium"],
    cta: { title: "Beide Wege im Detail", text: "Prüfungsablauf, Beispielaufgaben und Angebote je Prüfungsstufe.", href: "/de/gymivorbereitung-zuerich", label: "Prüfungsstufe wählen" },
    related: ["gymipruefung-zuerich-termine", "gymivorbereitung-kurs-privatunterricht-selbststudium"],
  },
  {
    ...base,
    slug: "gymipruefung-mathe-stoff",
    updated: "2026-12-04",
    title: "Was kommt an der Gymiprüfung in Mathe dran?",
    seoTitle: "Gymiprüfung Mathe Zürich: Was kommt dran?",
    description: "Der Mathestoff der ZAP im Kanton Zürich für Lang- und Kurzgymnasium: Themen, Dauer, Hilfsmittel und wie man damit übt.",
    topic: "Mathematik",
    reviewBy: "2027-08-31",
    sources: ["anforderungenLang", "anforderungenKurz", "taschenrechner", "langgymnasium", "kurzgymnasium"],
    cta: check,
    related: ["gymipruefung-mathe-beispielaufgaben", "gymipruefung-mathe-lernplan"],
  },
  {
    ...base,
    slug: "gymipruefung-mathe-beispielaufgaben",
    title: "Gymiprüfung Mathe: fünf eigene Beispielaufgaben mit Lösungswegen",
    seoTitle: "Gymiprüfung Mathe: 5 Beispielaufgaben mit Lösung",
    description: "Fünf eigene Mathe-Aufgaben zur Gymiprüfung Zürich, drei fürs Langgymnasium und zwei fürs Kurzgymnasium, jede mit ausführlichem Lösungsweg.",
    topic: "Mathematik",
    reviewBy: "2027-08-31",
    sources: ["anforderungenLang", "anforderungenKurz", "langgymnasium", "kurzgymnasium"],
    cta: check,
    related: ["gymipruefung-mathe-stoff", "gymipruefung-mathe-lernplan"],
  },
  {
    ...base,
    slug: "gymipruefung-mathe-lernplan",
    title: "Acht Wochen bis zur Gymiprüfung: ein Mathe-Lernplan",
    seoTitle: "8-Wochen-Lernplan für die Gymiprüfung Mathe",
    description: "Mathe-Lernplan für die letzten acht Wochen vor der ZAP am 8. März 2027, mit Wochenthemen für Lang- und Kurzgymnasium.",
    topic: "Planung",
    reviewBy: "2027-01-04",
    sources: ["anforderungenLang", "anforderungenKurz", "langgymnasium", "kurzgymnasium"],
    cta: { title: "Beim Plan begleiten lassen", text: "1:1-Lektionen zur Vorbereitung, online oder in Zürich.", href: "/de/gymi-nachhilfe-zuerich", label: "Privatunterricht ansehen" },
    related: ["gymipruefung-mathe-stoff", "gymipruefung-zuerich-termine"],
  },
  {
    ...base,
    slug: "gymivorbereitung-kurs-privatunterricht-selbststudium",
    title: "Vorbereitungskurs, Privatunterricht oder selbstständig üben: Was passt zu meinem Kind?",
    seoTitle: "Gymi-Kurs, Privatunterricht oder selbst üben?",
    description: "Vergleich für Eltern: Wann passt ein Vorbereitungskurs, wann Privatunterricht und wann reicht selbstständiges Üben für die Gymiprüfung?",
    topic: "Planung",
    reviewBy: "2027-08-31",
    sources: ["langgymnasium", "kurzgymnasium"],
    cta: { title: "Privatunterricht zur Gymivorbereitung", text: "Ablauf, Lehrperson und Preise.", href: "/de/gymi-nachhilfe-zuerich", label: "Privatunterricht ansehen" },
    related: ["gymipruefung-mathe-lernplan", "gymipruefung-mathe-beispielaufgaben"],
  },
  {
    ...base,
    slug: "alte-gymipruefungen-ueben",
    updated: "2026-12-04",
    title: "Alte Gymiprüfungen richtig üben und auswerten",
    seoTitle: "Alte Gymiprüfungen üben und richtig auswerten",
    description: "So wird aus einer alten ZAP eine nützliche Probe: Zeiten und Hilfsmittel, Fehler nach Ursache sortieren und das Resultat richtig einordnen.",
    topic: "Planung",
    reviewBy: "2027-08-31",
    sources: ["langgymnasium", "kurzgymnasium", "taschenrechner"],
    cta: check,
    related: ["gymipruefung-note-berechnen", "gymipruefung-mathe-lernplan"],
  },
  {
    ...base,
    slug: "gymipruefung-note-berechnen",
    title: "Gymiprüfung Zürich: Welche Note braucht mein Kind?",
    seoTitle: "Gymiprüfung Zürich: Welche Note braucht es?",
    description: "Prüfungsnote, Vorleistungsnote und Bestehensgrenze der ZAP für Lang- und Kurzgymnasium, mit durchgerechneten Beispielen.",
    topic: "Prüfung",
    reviewBy: "2027-08-31",
    sources: ["langgymnasium", "kurzgymnasium"],
    cta: { title: "Wo lohnt sich das Üben?", text: "Mathematik zählt zur Hälfte. Der Mathe-Check zeigt erste Übungsthemen.", href: "/de/gymi-mathe-check", label: "Mathe-Check: Stufe wählen" },
    related: ["alte-gymipruefungen-ueben", "gymipruefung-zuerich-termine"],
  },
];
