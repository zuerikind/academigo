import Link from "next/link";
import { Block, Table } from "@/components/gymi/blocks";
import { zapSources } from "@/config/gymi";

export default function Body() {
  return (
    <>
      <Block title="The short answer">
        <p>Past Gymi exams come from the Canton of Zurich: its exam archive provides sample exams with solutions, linked from the pages on the <a href={zapSources.langgymnasium.href} target="_blank" rel="noopener noreferrer">Langgymnasium</a> and the <a href={zapSources.kurzgymnasium.href} target="_blank" rel="noopener noreferrer">Kurzgymnasium</a> (both in German).</p>
        <p>A past exam helps most when it is taken like the real one: in one go, with the right timing and the permitted aids. Just as important is the hour afterwards, in which every mistake gets a cause.</p>
      </Block>
      <Block title="What a realistic trial run looks like">
        <p>For the Langgymnasium, new <a href={zapSources.anforderungenLang.href} target="_blank" rel="noopener noreferrer">exam requirements</a> (German) apply from 2027; in German they are adapted to the new 6th-grade textbook. Older exams may differ.</p>
        <Table
          locale="en"
          caption="Timing and aids for a trial exam at home"
          head={["", "Langgymnasium", "Kurzgymnasium"]}
          rows={[
            ["Language analysis and reading comprehension", "45 minutes", "45 minutes"],
            ["Mathematics", "60 minutes, no calculator", "90 minutes, with a permitted calculator"],
            ["Essay", "60 minutes", "90 minutes"],
          ]}
        />
        <ul>
          <li>Put a clock on the table and the phone out of the room.</li>
          <li>No help and no checking in between while the clock runs.</li>
          <li>When time is up, put the pen down. If your child keeps going, they mark the rest in a different colour.</li>
        </ul>
      </Block>
      <Block title="Sorting mistakes by cause">
        <Table
          locale="en"
          caption="Causes of mistakes and a fitting next exercise"
          head={["Cause", "How to recognise it", "Next exercise"]}
          rows={[
            ["Content gap", "No approach even without time pressure", "Have the topic explained, then three simple tasks on it"],
            ["Misread the question", "Calculated correctly but answered the wrong question", "Underline the question and draft the answer sentence first"],
            ["Careless slip", "Right method, calculation or copying error", "Check every result with an estimate or a proof by substitution"],
            ["Time", "Solvable tasks left empty at the end", "Skim all tasks first, mark the hard ones and solve them later"],
          ]}
        />
        <p>The outcome is not a long list but at most two causes to work on until the next trial run.</p>
      </Block>
      <Block title="What does the result mean?">
        <p>A trial run shows where your child stands on one day, with one exam. At home it does not give a reliable exam grade, least of all for the essay, and no statement on whether the exam will be passed. The comparison is what counts: does the same cause of mistakes appear less often in the next trial run?</p>
      </Block>
      <Block title="How many trial runs, and how far apart?">
        <p>As a suggestion from Academigo: one trial run at the start, then one roughly every two to three weeks, with targeted work on the gaps in between. Shortly before the exam it is better to revise familiar material than to force yet another full trial run. How this fits into eight weeks is shown in the <Link href="/en/ratgeber/gymipruefung-mathe-lernplan">study plan</Link>.</p>
        <p>For a short start without a full exam, there is the <Link href="/en/gymi-mathe-check">maths check</Link>.</p>
      </Block>
    </>
  );
}
