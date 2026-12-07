import Link from "next/link";
import { Block, Table } from "@/components/gymi/blocks";
import { zapFor } from "@/config/gymi";

const zap = zapFor("en");

export default function Body() {
  return (
    <>
      <Block title="Who is the plan for?">
        <p>For anyone who has covered most of the maths content at school and wants to structure the last eight weeks before the exam on {zap.examDate}. The plan is a suggestion from Academigo, not a programme of the Canton. It assumes three sessions a week of 30 to 45 minutes; German comes on top.</p>
      </Block>
      <Block title="The eight weeks at a glance">
        <Table
          locale="en"
          caption="Maths study plan from 11 January to 7 March 2027"
          head={["Week", "Langgymnasium", "Kurzgymnasium"]}
          rows={[
            ["1: 11–17 Jan", "Where you stand: maths check and one past exam", "Where you stand: maths check and one past exam"],
            ["2: 18–24 Jan", "Basic operations, divisibility, estimating", "Arithmetic rules, powers, roots, expressions"],
            ["3: 25–31 Jan", "Fractions, decimals, proportions", "Linear equations and word problems"],
            ["4: 1–7 Feb", "Units of measurement, time, speed", "Percentages, proportionality, charts"],
            ["5: 8–14 Feb", "Proportionality and combinatorics", "Angles, Pythagoras, Thales, areas"],
            ["6: 15–21 Feb", "Area, volume, constructions, nets", "Solids, symmetries, probability"],
            ["7: 22–28 Feb", "One past exam in 60 minutes, rework mistakes", "One past exam in 90 minutes, rework mistakes"],
            ["8: 1–7 Mar", "Light revision, get materials ready, sleep early", "Light revision, get calculator and materials ready, sleep early"],
          ]}
        />
        <p><strong>Do not forget:</strong> registration for the exam with the Canton is only open until 10 February 2027 (week 5).</p>
      </Block>
      <Block title="What does a practice week look like?">
        <ol>
          <li><strong>Session 1:</strong> Refresh the weekly topic and solve simple tasks.</li>
          <li><strong>Session 2:</strong> Harder tasks on the topic, writing out the full solution.</li>
          <li><strong>Session 3:</strong> Mixed tasks from earlier weeks against the clock. Mistakes go into a mistake notebook.</li>
        </ol>
      </Block>
      <Block title="What if the plan does not work out?">
        <p>Cut the volume first, not the rest. If a topic stays stubbornly unclear, an explanation from outside helps: from the teacher, in a study group or in <Link href="/en/gymi-nachhilfe-zuerich">private tutoring</Link>. If you start later, use the <Link href="/en/gymi-mathe-check">maths check</Link> to pick the two or three biggest gaps and keep the rest alive with short revision.</p>
      </Block>
    </>
  );
}
