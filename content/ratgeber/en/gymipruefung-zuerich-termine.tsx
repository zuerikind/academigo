import Link from "next/link";
import { Block, OfficialRegistrationNote, Table } from "@/components/gymi/blocks";
import { zapFor } from "@/config/gymi";

const zap = zapFor("en");

export default function Body() {
  return (
    <>
      <Block title="When is the 2027 Gymi exam?">
        <p>The written central entrance exam (Zentrale Aufnahmeprüfung, ZAP) for the Langgymnasium and Kurzgymnasium takes place on <strong>{zap.examDate}</strong>. It applies to entry in the 2027/28 school year. For the following round, the Canton already names {zap.nextExamDate}.</p>
        <p><strong>Ill on exam day?</strong> Anyone who cannot sit the exam must tell the school management immediately, hand in a medical certificate within three days and will be called to the make-up exam. Anyone who turns up for the exam is considered fit to sit it: a medical certificate cannot be submitted afterwards.</p>
        <p>Maths counts for half of the exam grade. <Link href="/en/gymi-mathe-check">The free maths check</Link> shows where your child stands, with no sign-up.</p>
      </Block>
      <Block title="How and by when do you register?">
        <p>Registration for the ZAP runs from {zap.registration} online in the Canton of Zurich’s ZAP portal and costs {zap.fee}.</p>
        <Table
          locale="en"
          caption="Deadlines and fee for the 2027 Gymi exam"
          head={["What", "Information from the Canton"]}
          rows={[
            ["Registration window", zap.registration],
            ["Art and sports Gymnasium", `${zap.registrationArts}, with its own rules`],
            ["Fee", `${zap.fee}, non-refundable`],
            ["Documents", "Report card of the 1st semester; from Sek B also the recommendation of the class teacher"],
          ]}
        />
        <ol>
          <li>Register in the <a href="https://www.zap.zh.ch/loginto.php?mode=0&lang=" target="_blank" rel="noopener noreferrer">ZAP portal</a> (German). This is possible before the registration window opens; the login details arrive by email.</li>
          <li>Register within the registration window. Anyone coming from a public primary school or a public Zurich Sek A uploads the January report card; until then the registration counts as provisional.</li>
          <li>Upload the report card, pay the fee and complete the registration before the deadline.</li>
        </ol>
        <p>The deadline is binding. Between the January report card and the deadline on 10 February there is little time.</p>
        <OfficialRegistrationNote locale="en" />
      </Block>
      <Block title="Who can take part?">
        <ul>
          <li><strong>Langgymnasium:</strong> attending 6th primary class, born after 31 July 2012.</li>
          <li><strong>Kurzgymnasium:</strong> attending or having attended 2nd or 3rd secondary class (stream A or B) or an equivalent education; born after 30 June 2010. From stream B with the written recommendation of the class teacher.</li>
        </ul>
      </Block>
      <Block title="What does exam day look like?">
        <p>All three exam parts take place on the same day: 8:00 to 11:45 for the Langgymnasium, 9:00 to 14:45 for the Kurzgymnasium.</p>
        <Table
          locale="en"
          caption="Schedule on exam day"
          head={["Part", "Langgymnasium", "Kurzgymnasium"]}
          rows={[
            ["Language analysis and reading comprehension", "8:00 – 8:45", "9:00 – 9:45"],
            ["Mathematics", "9:15 – 10:15", "10:15 – 11:45"],
            ["Essay", "10:45 – 11:45", "13:15 – 14:45"],
          ]}
        />
        <p>Bring, among other things, official ID and writing materials. Digital devices are handed in, so an analogue watch is useful. The full list of aids is on the Canton’s pages.</p>
      </Block>
      <Block title="How is the grade calculated?">
        <p>The exam grade is made up half of maths and a quarter each of the essay and language analysis and reading comprehension. If a prior-performance grade (Vorleistungsnote, the grade from the public school year) counts, the exam grade and the prior-performance grade each make up half of the overall grade.</p>
        <Table
          locale="en"
          caption="Pass marks"
          head={["Situation", "Overall grade needed"]}
          rows={[
            ["With prior-performance grade", "at least 4.75"],
            ["Without prior-performance grade", "at least 4.5"],
          ]}
        />
        <p>For the Langgymnasium the prior-performance grade is made up of German and maths; for the Kurzgymnasium of German, English, French, Natur und Technik (science) and maths. It only counts if a grade exists in all these subjects and, at registration, the child attends a public 6th primary class (Langgymnasium) or a public Sek A without ability levels or with all level subjects at the highest level (Kurzgymnasium). <Link href="/en/ratgeber/gymipruefung-note-berechnen">With worked examples: what grade is needed?</Link></p>
      </Block>
      <Block title="When does the decision come?">
        <p>The exam decision arrives by post and can be viewed online the next day. The Canton does not give a fixed date on the exam pages. Anyone who passes is entitled to enter the probation period in the following school year.</p>
        <p>Keep reading: <Link href="/en/ratgeber/gymipruefung-mathe-stoff">What is tested in maths</Link>.</p>
      </Block>
    </>
  );
}
