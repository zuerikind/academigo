import Link from "next/link";
import { Block, Table } from "@/components/gymi/blocks";

export default function Body() {
  return (
    <>
      <Block title="The short answer">
        <p>It depends on what your child is missing: structure, explanations for specific gaps, or mainly practice time. None of the three options can promise exam success.</p>
      </Block>
      <Block title="Comparison">
        <Table
          locale="en"
          caption="Prep course, private tutoring and practising alone compared"
          head={["", "Prep course", "Private tutoring", "Practising alone"]}
          rows={[
            ["Structure", "Set by the course plan", "Agreed individually", "The family has to create it"],
            ["Addressing gaps", "Limited, group pace", "Targeted", "Only as good as your own error analysis"],
            ["Comparison with others", "Yes", "No", "No"],
            ["Dates", "Fixed", "By arrangement", "Free"],
            ["Cost", "Depends on the provider", "Per lesson", "The Canton's past exams are freely available"],
            ["Fits best if", "the child likes learning in groups and should practise widely", "individual topics block progress or uncertainty is high", "the child works independently and understands mistakes"],
          ]}
        />
      </Block>
      <Block title="How do you tell what is missing?">
        <ul>
          <li><strong>The child does not know where to start:</strong> First they need a plan, for example the <Link href="/en/ratgeber/gymipruefung-mathe-lernplan">8-week study plan</Link>.</li>
          <li><strong>Always the same mistakes:</strong> Someone should look at the thinking, not just the result.</li>
          <li><strong>Everything works, but never in time:</strong> Practise past exams with a clock.</li>
          <li><strong>Arguments at the kitchen table:</strong> A person from outside can relieve both sides.</li>
        </ul>
      </Block>
      <Block title="What do you ask a provider?">
        <ul>
          <li>Is the offer aimed at the Langgymnasium or the Kurzgymnasium?</li>
          <li>Who teaches, with what experience of the ZAP?</li>
          <li>How large are the groups, and how are essays marked?</li>
          <li>What does it cost in total, and how can you leave?</li>
        </ul>
      </Block>
      <Block title="What does Academigo offer?">
        <p>Academigo offers <Link href="/en/gymi-nachhilfe-zuerich">1:1 private tutoring</Link>. There are no fixed dates yet for the <Link href="/en/gymi-vorbereitungskurs-zuerich">prep course</Link>; you can register your interest. The free <Link href="/en/gymi-mathe-check">maths check</Link> is a good way to start.</p>
      </Block>
    </>
  );
}
