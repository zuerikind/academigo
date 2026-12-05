/** Official exam pages of the Canton of Zurich, linked from the math check. */
const zapBase = "https://www.zh.ch/de/bildung/schulen/maturitaetsschule/zentrale-aufnahmepruefung";

export const zapSources = {
  langgymnasium: {
    label: "Kanton Zürich: Prüfung für das Langgymnasium",
    href: `${zapBase}/pruefung-fuer-das-langgymnasium.html`,
  },
  kurzgymnasium: {
    label: "Kanton Zürich: Prüfung für das Kurzgymnasium",
    href: `${zapBase}/pruefung-fuer-das-kurzgymnasium.html`,
  },
} as const;
