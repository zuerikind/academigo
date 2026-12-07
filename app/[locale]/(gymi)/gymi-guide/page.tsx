import { notFound } from "next/navigation";
import { Actions, Block, Example, PageShell, Sources, Table } from "@/components/gymi/blocks";
import { mathCheckEntry, zap, zapSources } from "@/config/gymi";
import { guideChecklist, guideTasks, guideWeeks } from "@/data/guide";
import { isLocale } from "@/lib/i18n/config";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };
const path = "/de/gymi-guide";

// noindex until the guide is released: the page is reachable by link only.
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (locale !== "de") return {};
  return pageMetadata({ locale, path, title: "Gratis-Guide zur Gymiprüfung Mathe (Zürich)", description: "Lernplan, Checkliste und sechs eigene Aufgaben mit Lösungen für Lang- und Kurzgymnasium. Kostenlos, ohne Anmeldung.", index: false });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || locale !== "de") notFound();
  const lang = mathCheckEntry("langgymnasium", locale), kurz = mathCheckEntry("kurzgymnasium", locale);
  const checks = [
    { label: "Mathe-Check fürs Langgymnasium", href: lang.href, primary: true },
    { label: "Mathe-Check fürs Kurzgymnasium", href: kurz.href, primary: true },
  ];
  return (
    <PageShell
      locale={locale}
      crumbs={[{ name: "Gratis-Guide", path }]}
      eyebrow="Kostenlos, ohne Anmeldung"
      title="Dein Guide zur Gymiprüfung in Mathe"
      lead={<p>Lernplan, Checkliste und sechs eigene Aufgaben mit Lösungen. Rechne zuerst selbst auf Papier, dann öffne den Lösungsweg. Die Aufgaben sind von Academigo und keine Originalaufgaben der ZAP.</p>}
      actions={<Actions items={checks} />}
    >
      <Block title="Das Wichtigste zur Prüfung">
        <Table
          caption={`Gymiprüfung ${zap.examYear}`}
          head={["Was", "Angabe des Kantons Zürich"]}
          rows={[
            ["Prüfungstag", zap.examDate],
            ["Anmeldung", zap.registration],
            ["Fächer", "Deutsch und Mathematik, schriftlich"],
            ["Mathematik, Langgymnasium", "9.15 bis 10.15 Uhr, ohne Taschenrechner und ohne Formelsammlung"],
            ["Mathematik, Kurzgymnasium", "10.15 bis 11.45 Uhr, nur erlaubte Taschenrechner, ohne Formelsammlung"],
          ]}
        />
        <p>Die Mathematik zählt zur Hälfte der Prüfungsnote. Alle Angaben stammen von den Seiten des Kantons (siehe Quellen) und gelten für die Prüfung {zap.examYear}.</p>
      </Block>
      <Block title="Lernplan in 6 Wochen">
        <Table caption="Sechs Wochen Mathe" head={["Woche", "Thema", "Was du machst"]} rows={guideWeeks.map((w) => [...w])} />
        <p>Jeden Tag eine neue Aufgabe und eine alte Fehleraufgabe nochmals. Am Wochenende kurz notieren, was noch hakt.</p>
      </Block>
      <Block title="Checkliste vor der Prüfung">
        <ul>{guideChecklist.map((c) => <li key={c}>{c}</li>)}</ul>
      </Block>
      <Block title="Drei Aufgaben fürs Langgymnasium" id="langgymnasium">
        {guideTasks.langgymnasium.map((t, i) => <Example key={t.title} title={`Aufgabe ${i + 1}: ${t.title}`} task={t.task} steps={[...t.steps]} />)}
      </Block>
      <Block title="Drei Aufgaben fürs Kurzgymnasium" id="kurzgymnasium">
        {guideTasks.kurzgymnasium.map((t, i) => <Example key={t.title} title={`Aufgabe ${i + 1}: ${t.title}`} task={t.task} steps={[...t.steps]} />)}
      </Block>
      <Block title="Dein nächster Schritt">
        <p>Mach den kostenlosen Mathe-Check für deine Stufe und sieh, wo du stehst.</p>
        <Actions items={checks} />
      </Block>
      <Sources locale={locale} items={[zapSources.langgymnasium, zapSources.kurzgymnasium, zapSources.taschenrechner]} checkedOn={zap.checkedOn} />
    </PageShell>
  );
}
