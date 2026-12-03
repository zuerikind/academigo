import type { ComponentType } from "react";
import { articles } from "./meta";
import AltePruefungen from "./alte-gymipruefungen-ueben";
import Note from "./gymipruefung-note-berechnen";
import Beispielaufgaben from "./gymipruefung-mathe-beispielaufgaben";
import Lernplan from "./gymipruefung-mathe-lernplan";
import Stoff from "./gymipruefung-mathe-stoff";
import Termine from "./gymipruefung-zuerich-termine";
import Vergleich from "./gymivorbereitung-kurs-privatunterricht-selbststudium";
import LangOderKurz from "./langgymnasium-oder-kurzgymnasium";

export const bodies: Record<string, ComponentType> = {
  "alte-gymipruefungen-ueben": AltePruefungen,
  "gymipruefung-note-berechnen": Note,
  "gymipruefung-zuerich-termine": Termine,
  "langgymnasium-oder-kurzgymnasium": LangOderKurz,
  "gymipruefung-mathe-stoff": Stoff,
  "gymipruefung-mathe-beispielaufgaben": Beispielaufgaben,
  "gymipruefung-mathe-lernplan": Lernplan,
  "gymivorbereitung-kurs-privatunterricht-selbststudium": Vergleich,
};

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
export { articles };
