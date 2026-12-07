import Link from "next/link";
import { notFound } from "next/navigation";
import { Block, OfficialRegistrationNote, PageShell, Table } from "@/components/gymi/blocks";
import { TrackedButton } from "@/components/gymi/TrackedButton";
import { Button } from "@/components/ui/Button";
import { Inquiry } from "@/components/gymi/Inquiry";
import { TutorCard } from "@/components/gymi/TutorCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { lessonMinutes } from "@/config/gymi";
import { pricingAmounts } from "@/data/pricing";
import { isLocale } from "@/lib/i18n/config";
import { pageMetadata, serviceJsonLd } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

const slug = "gymi-nachhilfe-zuerich";
const names: Record<string, string> = { starter: "Academigo Starter", focus: "Academigo Focus", excellence: "Academigo Excellence" };
const offersList = pricingAmounts.tiers.map((t) => ({ name: names[t.id], priceChf: t.priceChf, credits: t.credits }));

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const en = locale === "en";
  return pageMetadata({
    locale,
    path: `/${locale}/${slug}`,
    title: en ? "Gymnasium tutoring in Zurich: one-to-one private lessons" : "Gymi-Nachhilfe Zürich: Privatunterricht 1:1",
    description: en
      ? "One-to-one private lessons for the Zurich Gymnasium entrance exam: 50-minute lessons online or in Zurich, vetted teachers, prices from CHF 79 per lesson."
      : "1:1-Privatunterricht für die Gymiprüfung Zürich: 50-Minuten-Lektionen online oder in Zürich, geprüfte Lehrpersonen, Preise ab CHF 79 pro Lektion.",
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const en = locale === "en";
  const path = `/${locale}/${slug}`;
  const app = `https://app.academigo.xyz/${locale}`;
  const description = en
    ? "One-to-one private lessons for the Zurich Gymnasium entrance exam: 50-minute lessons online or in Zurich, vetted teachers, prices from CHF 79 per lesson."
    : "1:1-Privatunterricht für die Gymiprüfung Zürich: 50-Minuten-Lektionen online oder in Zürich, geprüfte Lehrpersonen, Preise ab CHF 79 pro Lektion.";

  return (
    <PageShell
      locale={locale}
      crumbs={[{ name: en ? "Gymnasium preparation Zurich" : "Gymivorbereitung Zürich", path: `/${locale}/gymivorbereitung-zuerich` }, { name: en ? "Private lessons" : "Privatunterricht", path }]}
      eyebrow={en ? "Langgymnasium and Kurzgymnasium" : "Lang- und Kurzgymnasium"}
      title={en ? "Gymnasium tutoring in Zurich: private lessons" : "Gymi-Nachhilfe in Zürich: Privatunterricht"}
      lead={
        <p>
          {en
            ? `One-to-one lessons of ${lessonMinutes} minutes to prepare for the Gymnasium entrance exam, online or in Zurich depending on availability.`
            : `1:1-Lektionen von ${lessonMinutes} Minuten zur Vorbereitung auf die Gymiprüfung, online oder nach Verfügbarkeit vor Ort in Zürich.`}
        </p>
      }
      actions={
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button href="#anfrage" variant="accent" size="lg" className="text-center">
            {en ? "Request private lessons" : "Privatunterricht anfragen"}
          </Button>
          <TrackedButton label={en ? "To the packages with an existing account" : "Mit bestehendem Konto zu den Paketen"} href={`${app}/student/packages`} event="app_booking_click" params={{ offer: "privatunterricht" }} />
        </div>
      }
    >
      <JsonLd data={serviceJsonLd({ path, name: en ? "Private lessons for Gymnasium preparation" : "Privatunterricht zur Gymivorbereitung", description, offers: offersList })} />

      <Block title={en ? "How does booking work?" : "Wie läuft eine Buchung ab?"}>
        {en ? (
          <>
            <p>You can send us an enquiry first. If you want to book yourself, proceed like this:</p>
            <ol>
              <li>Create an account on <a href={`${app}/signup?role=student`} target="_blank" rel="noopener">app.academigo.xyz</a>, confirm your email and fill in your profile.</li>
              <li>Buy a lesson package (card or TWINT, payment via Stripe).</li>
              <li>Choose a teacher and request an appointment in the calendar.</li>
              <li>The appointment applies once the teacher has confirmed it.</li>
            </ol>
            <p>After your first registration, open the packages in the &quot;Packages&quot; section of your account. If you already have an account, &quot;To the packages with an existing account&quot; takes you straight there after login. The chosen exam level is not passed on to the app.</p>
          </>
        ) : (
          <>
            <p>Du kannst uns zuerst eine Anfrage schicken. Wer selbst buchen will, geht so vor:</p>
            <ol>
              <li>Konto auf <a href={`${app}/signup?role=student`} target="_blank" rel="noopener">app.academigo.xyz</a> erstellen, E-Mail bestätigen und Profil ausfüllen.</li>
              <li>Ein Lektionspaket kaufen (Karte oder TWINT, Zahlung über Stripe).</li>
              <li>Lehrperson wählen und im Kalender einen Termin anfragen.</li>
              <li>Der Termin gilt, sobald die Lehrperson ihn bestätigt hat.</li>
            </ol>
            <p>Nach der ersten Registrierung öffnest du die Pakete im Bereich «Pakete» deines Kontos. Wer schon ein Konto hat, gelangt über «Mit bestehendem Konto zu den Paketen» nach dem Login direkt dorthin. Die gewählte Prüfungsstufe wird nicht an die App übergeben.</p>
          </>
        )}
      </Block>

      <Block title={en ? "What do private lessons cost?" : "Was kostet der Privatunterricht?"}>
        <Table
          locale={locale}
          caption={en ? "Lesson packages and prices" : "Lektionspakete und Preise"}
          head={en ? ["Package", "Lessons", "Price", "Per lesson"] : ["Paket", "Lektionen", "Preis", "Pro Lektion"]}
          rows={offersList.map((o) => [o.name, String(o.credits), `CHF ${o.priceChf}`, `CHF ${o.priceChf / o.credits}`])}
        />
        <p>
          {en
            ? "One-off purchase, no subscription, credit does not expire. A confirmed lesson can be cancelled up to 24 hours before it starts; the credit is then returned."
            : "Einmaliger Kauf ohne Abo, Guthaben verfällt nicht. Eine bestätigte Lektion kann bis 24 Stunden vor Beginn abgesagt werden, das Guthaben kommt dann zurück."}
        </p>
      </Block>

      <Block title={en ? "How do I choose the teacher?" : "Wie wähle ich die Lehrperson?"}>
        <p>
          {en
            ? "Every teacher is vetted by the Academigo team before their profile becomes visible. For Gymnasium preparation, look at subjects, experience with the ZAP and teaching format. German counts for half of the exam grade: ask for it explicitly if you need support there. If you are unsure, tell us the exam level and subjects in your enquiry."
            : "Jede Lehrperson wird vom Academigo-Team geprüft, bevor ihr Profil sichtbar ist. Für die Gymivorbereitung lohnt sich der Blick auf Fächer, Erfahrung mit der ZAP und Unterrichtsform. Deutsch zählt die Hälfte der Prüfungsnote: Frag ausdrücklich danach, wenn ihr dort Unterstützung braucht. Wenn du unsicher bist, nenne uns in der Anfrage Prüfungsstufe und Fächer."}
        </p>
        <TutorCard locale={locale} />
      </Block>

      <Block title={en ? "What do the lessons look like?" : "Wie sieht der Unterricht aus?"}>
        <p>
          {en ? (
            <>Content and pace depend on where the child stands. The <Link href={`/${locale}/gymi-mathe-check`}>maths check</Link> is a good starting point: bring your sheet with your working to the first lesson.</>
          ) : (
            <>Inhalt und Tempo richten sich nach dem Stand des Kindes. Als Einstieg eignet sich der <Link href={`/${locale}/gymi-mathe-check`}>Mathe-Check</Link>: Bring dein Blatt mit deinen Lösungswegen in die erste Lektion mit.</>
          )}
        </p>
      </Block>

      <Block id="anfrage" title={en ? "Request private lessons" : "Privatunterricht anfragen"}>
        <p>
          {en
            ? "The enquiry is non-binding. A lesson is only booked once a package has been bought and the teacher has confirmed the appointment."
            : "Die Anfrage ist unverbindlich. Gebucht ist eine Lektion erst, wenn ein Paket gekauft ist und die Lehrperson den Termin bestätigt hat."}
        </p>
        <div className="mt-4">
          <Inquiry offer="privatunterricht" submitLabel={en ? "Send enquiry" : "Anfrage senden"} locale={locale} />
        </div>
      </Block>

      <Block title={en ? "Official exam registration" : "Offizielle Prüfungsanmeldung"}>
        <OfficialRegistrationNote locale={locale} />
      </Block>
    </PageShell>
  );
}
