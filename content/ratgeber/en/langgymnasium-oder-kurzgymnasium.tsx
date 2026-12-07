import Link from "next/link";
import { Block, Table } from "@/components/gymi/blocks";

export default function Body() {
  return (
    <>
      <Block title="What is the difference?">
        <p>Both paths lead to the Gymnasium in the Canton of Zurich. They differ in when you enter and how long it lasts.</p>
        <Table
          locale="en"
          caption="Langgymnasium and Kurzgymnasium compared"
          head={["", "Langgymnasium", "Kurzgymnasium"]}
          rows={[
            ["Entry", "After 6th primary class", "After 2nd or 3rd Sek or the 2nd year of the Langgymnasium"],
            ["Duration", "6 years", "4 years"],
            ["Maths at the ZAP", "60 minutes, no calculator", "90 minutes, with a permitted calculator"],
            ["Essay at the ZAP", "60 minutes", "90 minutes"],
            ["Prior-performance grade", "German, maths", "German, English, French, Natur und Technik (science), maths"],
            ["Choosing the Matura profile", "From the 3rd year", "From the 1st year"],
          ]}
        />
        <p>The art and sports Gymnasium Rämibühl lasts one year longer in each case and has additional admission requirements.</p>
      </Block>
      <Block title="Do you miss out by waiting?">
        <p>The Kurzgymnasium is a regular entry point of its own: anyone who does not go to the Gymnasium after 6th grade can register for the exam from 2nd or 3rd Sek, provided the requirements are met. In the Langgymnasium, the transfer to the upper level after the first two years (Untergymnasium) is usually exam-free.</p>
      </Block>
      <Block title="Which questions help with the decision?">
        <ul>
          <li>Does the child want to go to the Gymnasium themselves, or mainly the adults?</li>
          <li>Can they cope with extra practice over several months without losing sleep and free time?</li>
          <li>Do they enjoy reading and writing, and do they stay with a hard maths task for a while?</li>
          <li>What does the class teacher say about where they currently stand?</li>
          <li>Would a year or two more time to mature in Sek help?</li>
        </ul>
        <p>None of these questions decides alone. A check of where you stand such as the <Link href="/en/gymi-mathe-check">maths check</Link> only shows the level in individual maths topics, not suitability for the Gymnasium.</p>
      </Block>
      <Block title="Where to next?">
        <ul>
          <li><Link href="/en/gymivorbereitung-zuerich/langgymnasium">Preparing for the Langgymnasium</Link></li>
          <li><Link href="/en/gymivorbereitung-zuerich/kurzgymnasium">Preparing for the Kurzgymnasium</Link></li>
        </ul>
      </Block>
    </>
  );
}
