import Link from "next/link";
import { Block, OfficialRegistrationNote, PageShell, Table } from "@/components/gymi/blocks";
import { TrackedButton } from "@/components/gymi/TrackedButton";
import { Button } from "@/components/ui/Button";
import { Inquiry } from "@/components/gymi/Inquiry";
import { TutorCard } from "@/components/gymi/TutorCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { lessonMinutes } from "@/config/gymi";
import { pricingAmounts } from "@/data/pricing";
import { pageMetadata, serviceJsonLd } from "@/lib/seo";

const path = "/de/gymi-nachhilfe-zuerich";
const description = "1:1-Privatunterricht für die Gymiprüfung Zürich: 50-Minuten-Lektionen online oder in Zürich, geprüfte Lehrpersonen, Preise ab CHF 79 pro Lektion.";
const names: Record<string, string> = { starter: "Academigo Starter", focus: "Academigo Focus", excellence: "Academigo Excellence" };
const offersList = pricingAmounts.tiers.map((t) => ({ name: names[t.id], priceChf: t.priceChf, credits: t.credits }));

export const metadata = pageMetadata({ locale: "de", path, title: "Gymi-Nachhilfe Zürich: Privatunterricht 1:1", description });

export default function Page() {
  return (
    <PageShell
      crumbs={[{ name: "Gymivorbereitung Zürich", path: "/de/gymivorbereitung-zuerich" }, { name: "Privatunterricht", path }]}
      eyebrow="Lang- und Kurzgymnasium"
      title="Gymi-Nachhilfe in Zürich: Privatunterricht"
      lead={<p>1:1-Lektionen von {lessonMinutes} Minuten zur Vorbereitung auf die Gymiprüfung, online oder nach Verfügbarkeit vor Ort in Zürich.</p>}
      actions={
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button href="#anfrage" variant="accent" size="lg" className="text-center">
            Privatunterricht anfragen
          </Button>
          <TrackedButton label="Mit bestehendem Konto zu den Paketen" href="https://app.academigo.xyz/de/student/packages" event="app_booking_click" params={{ offer: "privatunterricht" }} />
        </div>
      }
    >
      <JsonLd data={serviceJsonLd({ path, name: "Privatunterricht zur Gymivorbereitung", description, offers: offersList })} />

      <Block title="Wie läuft eine Buchung ab?">
        <p>Du kannst uns zuerst eine Anfrage schicken. Wer selbst buchen will, geht so vor:</p>
        <ol>
          <li>Konto auf <a href="https://app.academigo.xyz/de/signup?role=student" target="_blank" rel="noopener">app.academigo.xyz</a> erstellen, E-Mail bestätigen und Profil ausfüllen.</li>
          <li>Ein Lektionspaket kaufen (Karte oder TWINT, Zahlung über Stripe).</li>
          <li>Lehrperson wählen und im Kalender einen Termin anfragen.</li>
          <li>Der Termin gilt, sobald die Lehrperson ihn bestätigt hat.</li>
        </ol>
        <p>Nach der ersten Registrierung öffnest du die Pakete im Bereich «Pakete» deines Kontos. Wer schon ein Konto hat, gelangt über «Mit bestehendem Konto zu den Paketen» nach dem Login direkt dorthin. Die gewählte Prüfungsstufe wird nicht an die App übergeben.</p>
      </Block>

      <Block title="Was kostet der Privatunterricht?">
        <Table
          caption="Lektionspakete und Preise"
          head={["Paket", "Lektionen", "Preis", "Pro Lektion"]}
          rows={offersList.map((o) => [o.name, String(o.credits), `CHF ${o.priceChf}`, `CHF ${o.priceChf / o.credits}`])}
        />
        <p>Einmaliger Kauf ohne Abo, Guthaben verfällt nicht. Eine bestätigte Lektion kann bis 24 Stunden vor Beginn abgesagt werden, das Guthaben kommt dann zurück.</p>
      </Block>

      <Block title="Wie wähle ich die Lehrperson?">
        <p>Jede Lehrperson wird vom Academigo-Team geprüft, bevor ihr Profil sichtbar ist. Für die Gymivorbereitung lohnt sich der Blick auf Fächer, Erfahrung mit der ZAP und Unterrichtsform. Deutsch zählt die Hälfte der Prüfungsnote: Frag ausdrücklich danach, wenn ihr dort Unterstützung braucht. Wenn du unsicher bist, nenne uns in der Anfrage Prüfungsstufe und Fächer.</p>
        <TutorCard />
      </Block>

      <Block title="Wie sieht der Unterricht aus?">
        <p>Inhalt und Tempo richten sich nach dem Stand des Kindes. Als Einstieg eignet sich der <Link href="/de/gymi-mathe-check">Mathe-Check</Link>: Bring das Ergebnis und ein paar selbst gelöste Aufgaben in die erste Lektion mit.</p>
      </Block>

      <Block id="anfrage" title="Privatunterricht anfragen">
        <p>Die Anfrage ist unverbindlich. Gebucht ist eine Lektion erst, wenn ein Paket gekauft ist und die Lehrperson den Termin bestätigt hat.</p>
        <div className="mt-4">
          <Inquiry offer="privatunterricht" submitLabel="Anfrage senden" />
        </div>
      </Block>

      <Block title="Offizielle Prüfungsanmeldung">
        <OfficialRegistrationNote />
      </Block>
    </PageShell>
  );
}
