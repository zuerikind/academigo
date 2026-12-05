import Link from "next/link";
import { Block, Example } from "@/components/gymi/blocks";
import { Rich } from "@/components/gymi/Rich";
import { examples } from "@/data/beispielaufgaben";

export default function Body() {
  return (
    <>
      <Block title="So nutzt du die Aufgaben">
        <p>Erst selbst auf Papier rechnen, dann den Lösungsweg öffnen. Die Aufgaben stammen von Academigo und sind keine Originalaufgaben der ZAP. Die Aufgaben fürs Langgymnasium löst du ohne Taschenrechner.</p>
      </Block>
      {examples.map((example, i) => (
        <Block key={example.title} title={`Aufgabe ${i + 1}: ${example.title} (${example.level})`}>
          <Example title="Aufgabe" task={example.task} steps={example.steps} />
          <p><strong>Typische Falle:</strong> <Rich text={example.trap} /></p>
        </Block>
      ))}
      <Block title="Und die Originalprüfungen?">
        <p>Der Kanton Zürich veröffentlicht alte Aufnahmeprüfungen mit Lösungen auf den Prüfungsseiten, die unten bei den Quellen verlinkt sind. Für eine kurze Standortbestimmung gibt es den <Link href="/de/gymi-mathe-check">Mathe-Check mit weiteren Aufgaben</Link>.</p>
      </Block>
    </>
  );
}
