import Link from "next/link";
import { Block, Table } from "@/components/gymi/blocks";
import { zapSources } from "@/config/gymi";
import { examGrade, examGradeNeeded, neededRows, overallGrade, passWithoutPrior, passWithPrior } from "@/data/noten";

const n = (value: number) => value.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

export default function Body() {
  const withPrior = examGrade(5, 4.5, 4.5);
  const without = examGrade(5, 4, 4.5);
  return (
    <>
      <Block title="The short answer">
        <p>For the Zurich Gymi exam (ZAP) for both the Langgymnasium and the Kurzgymnasium: if a prior-performance grade (Vorleistungsnote, the grade from the school year) counts, you need an <strong>overall grade of at least {n(passWithPrior)}</strong>. If it does not count, the <strong>exam grade must be at least {n(passWithoutPrior)}</strong>.</p>
      </Block>
      <Block title="How is the exam grade made up?">
        <p>Maths counts for half; the essay and the language exam (language analysis and reading comprehension) count for a quarter each. Half a grade point more in maths raises the exam grade by a quarter point, half a point more in the essay by an eighth of a point.</p>
      </Block>
      <Block title="Does the prior-performance grade count?">
        <Table
          locale="en"
          caption="Prior-performance grade by exam"
          head={["", "Langgymnasium", "Kurzgymnasium"]}
          rows={[
            ["Counts if, at registration, the child attends", "a public 6th primary class", "a public Sek A without ability levels, or with all level subjects at the highest level"],
            ["Subjects", "German and maths, half each", "German, English, French, Natur und Technik (science), maths, one fifth each"],
            ["Condition", "A grade exists in both subjects", "A grade exists in all five subjects"],
          ]}
        />
        <p>In all other cases only the exam counts. For the Kurzgymnasium, the school maths grade is put together differently depending on the grade level; the details are on the Canton’s page.</p>
      </Block>
      <Block title="Example 1: with a prior-performance grade (Langgymnasium)">
        <ol>
          <li>School: German 5.0 and maths 4.5. Prior-performance grade: 4.75.</li>
          <li>Exam: maths 5.0, essay 4.5, language exam 4.5. Exam grade: {n(withPrior)}.</li>
          <li>Overall grade: (exam grade + prior-performance grade) : 2 = {n(overallGrade(withPrior, 4.75))}. That is exactly enough.</li>
        </ol>
      </Block>
      <Block title="Example 2: without a prior-performance grade">
        <ol>
          <li>Exam: maths 5.0, essay 4.0, language exam 4.5.</li>
          <li>Exam grade: 2.5 + 1.0 + 1.125 = {n(without)}, rounded to two decimal places 4.63.</li>
          <li>That is above {n(passWithoutPrior)}.</li>
        </ol>
      </Block>
      <Block title="Which exam grade reaches exactly 4.75?">
        <Table
          locale="en"
          caption="Exam grade needed for each prior-performance grade"
          head={["Prior-performance grade", "Exam grade for exactly 4.75"]}
          rows={neededRows.map((prior) => [n(prior), n(examGradeNeeded(prior))])}
        />
        <p>Because the overall grade is rounded to two decimal places, a marginally lower value can also be enough. The prior-performance grade is fixed with the report card: from then on, practice only helps for the exam.</p>
        <p>On its <a href={zapSources.langgymnasium.href} target="_blank" rel="noopener noreferrer">exam page</a> (German), the Canton offers its own tool for the grade needed. Its figures are binding.</p>
      </Block>
      <Block title="What does this mean for practising?">
        <p>Do not only work out the threshold, but practise with <Link href="/en/ratgeber/alte-gymipruefungen-ueben">past exams under time limits</Link>. A grade estimated at home is uncertain, especially for the essay.</p>
      </Block>
    </>
  );
}
