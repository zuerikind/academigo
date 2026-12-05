/**
 * Student voices on the home page. Add an entry only once its use on Academigo is
 * confirmed; while the list is empty the section is not rendered. At most three.
 */
export type Stimme = {
  id: string;
  /** Name exactly in the released form. */
  name: string;
  context: { de: string; en: string };
  /** Verbatim German original. */
  quote: string;
  /** Set only once the translation is confirmed; it is then marked as translated. */
  english?: string;
  /** Public page the quote is taken from. */
  source: string;
  /** Released video; file name in public/videos without extension. */
  video?: { file: string; seconds: number };
};

/** Released for Academigo on 5.12.2026. English translations are not released. */
export const stimmen: Stimme[] = [
  {
    id: "ruby",
    name: "Ruby",
    context: { de: "Mathematik • Gymiprüfung", en: "Mathematics • Gymnasium entrance exam" },
    quote: "Er hat mir Mathe so beigebracht, dass ich es verstehe, so wie es noch nie ein Lehrer gemacht hat.",
    source: "https://www.mathetogo.xyz/gymipruefung-zuerich",
    video: { file: "erfahrung-ruby", seconds: 55 },
  },
  {
    id: "una",
    name: "Una",
    context: { de: "Mathematik • Matura", en: "Mathematics • Matura" },
    quote: "Mit Omid konnte ich dann alles Schritt für Schritt in einem langsamen Tempo durchgehen, sodass ich auch alle Themen perfekt verstanden habe.",
    source: "https://www.mathetogo.xyz/mathe-nachhilfe-zuerich",
    video: { file: "erfahrung-una", seconds: 53 },
  },
];
