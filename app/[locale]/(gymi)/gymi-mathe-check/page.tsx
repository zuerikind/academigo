import { Actions, Block, Cards, PageShell } from "@/components/gymi/blocks";
import { mathCheckStart } from "@/config/gymi";
import { minutes, tasks, topics, type Level } from "@/data/mathcheck";
import { pageMetadata } from "@/lib/seo";

const path = "/de/gymi-mathe-check";

export const metadata = pageMetadata({
  locale: "de",
  path,
  title: "Gymi-Mathe-Check: Ablauf und Themen beider Stufen",
  description: "So läuft der Mathe-Check zur Gymiprüfung Zürich ab: Themen, Richtzeit und Taschenrechnerregel fürs Lang- und Kurzgymnasium und was das Ergebnis aussagt.",
});

const covered = (level: Level) => [...new Set(tasks[level].map((t) => topics[t.topic].label))].join(", ");

export default function Page() {
  const lang = mathCheckStart("langgymnasium");
  const kurz = mathCheckStart("kurzgymnasium");
  const elsewhere = [lang.external && "Langgymnasium", kurz.external && "Kurzgymnasium"].filter(Boolean).join(" und ");
  return (
    <PageShell
      crumbs={[{ name: "Gymi-Mathe-Check", path }]}
      eyebrow="Kostenlos, ohne Konto"
      title="Gymi-Mathe-Check"
      lead={<p>Eine kurze Standortbestimmung in Mathematik für alle, die sich auf die Gymiprüfung im Kanton Zürich vorbereiten. Wähle deine Prüfung.</p>}
      actions={
        <Actions
          items={[
            { label: "Mathe-Check fürs Langgymnasium starten", href: lang.href, primary: true },
            { label: "Mathe-Check fürs Kurzgymnasium starten", href: kurz.href, primary: true },
          ]}
        />
      }
    >
      <Block title="Für wen ist welcher Check?">
        <Cards
          items={[
            { title: "Langgymnasium (6. Klasse)", text: `${tasks.langgymnasium.length} Aufgaben, rund ${minutes.langgymnasium} Minuten, ohne Taschenrechner: ${covered("langgymnasium")}.`, href: lang.href, cta: "Mathe-Check Langgymnasium starten" },
            { title: "Kurzgymnasium (Sek)", text: `${tasks.kurzgymnasium.length} Aufgaben, rund ${minutes.kurzgymnasium} Minuten, Taschenrechner erlaubt: ${covered("kurzgymnasium")}.`, href: kurz.href, cta: "Mathe-Check Kurzgymnasium starten" },
          ]}
        />
      </Block>
      <Block title="Wie läuft der Check ab?">
        <ol>
          <li>Plane die Richtzeit ein: {minutes.langgymnasium} Minuten fürs Langgymnasium, {minutes.kurzgymnasium} Minuten fürs Kurzgymnasium. Das sind Richtzeiten für diesen Check. Ein Countdown läuft mit; du kannst ihn einklappen und nach Ablauf weiterarbeiten.</li>
          <li>Löse die Aufgaben auf Papier und gib nur deine Endergebnisse ein.</li>
          <li>Nach dem Auswerten siehst du die geprüften Themen, Lösungswege und Vorschläge zum Weiterüben.</li>
        </ol>
        <p>
          {elsewhere
            ? `Der Check für das ${elsewhere} öffnet sich auf Mathetogo.`
            : "Deine Antworten und das Ergebnis werden weder gespeichert noch an uns gesendet. Beim Neuladen oder Verlassen der Seite geht der Versuch verloren."}
        </p>
      </Block>
      <Block title="Was sagt das Ergebnis aus?">
        <p>Es zeigt, wie sicher die hier geprüften Mathe-Themen gerade sitzen. Zehn Aufgaben decken nicht den ganzen Prüfungsstoff ab, Deutsch wird nicht geprüft, und aus dem Ergebnis lässt sich weder eine Note noch eine Erfolgschance ableiten. Die Aufgaben stammen von Academigo und sind keine Originalaufgaben des Kantons.</p>
      </Block>
    </PageShell>
  );
}
