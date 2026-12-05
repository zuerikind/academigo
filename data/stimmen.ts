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
};

export const stimmen: Stimme[] = [];
