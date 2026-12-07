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
import AltePruefungenEn from "./en/alte-gymipruefungen-ueben";
import NoteEn from "./en/gymipruefung-note-berechnen";
import BeispielaufgabenEn from "./en/gymipruefung-mathe-beispielaufgaben";
import LernplanEn from "./en/gymipruefung-mathe-lernplan";
import StoffEn from "./en/gymipruefung-mathe-stoff";
import TermineEn from "./en/gymipruefung-zuerich-termine";
import VergleichEn from "./en/gymivorbereitung-kurs-privatunterricht-selbststudium";
import LangOderKurzEn from "./en/langgymnasium-oder-kurzgymnasium";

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

export const bodiesEn: Record<string, ComponentType> = {
  "alte-gymipruefungen-ueben": AltePruefungenEn,
  "gymipruefung-note-berechnen": NoteEn,
  "gymipruefung-zuerich-termine": TermineEn,
  "langgymnasium-oder-kurzgymnasium": LangOderKurzEn,
  "gymipruefung-mathe-stoff": StoffEn,
  "gymipruefung-mathe-beispielaufgaben": BeispielaufgabenEn,
  "gymipruefung-mathe-lernplan": LernplanEn,
  "gymivorbereitung-kurs-privatunterricht-selbststudium": VergleichEn,
};

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
export { articles };
