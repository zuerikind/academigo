import Link from "next/link";
import { Block, Table } from "@/components/gymi/blocks";

export default function Body() {
  return (
    <>
      <Block title="What is tested in maths?">
        <p>The ZAP for the Langgymnasium tests numbers and variables, shape and space, and quantities, functions and data, without a calculator. The Kurzgymnasium covers numbers and variables, quantities, functions, data and chance, and geometry, with a permitted calculator.</p>
        <p>The Canton sets the content in its own exam requirements. They follow the Zurich Lehrplan 21 (curriculum) and the compulsory teaching materials.</p>
        <Table
          locale="en"
          caption="Framework of the maths exam"
          head={["", "Langgymnasium", "Kurzgymnasium"]}
          rows={[
            ["Duration", "60 minutes", "90 minutes"],
            ["Content covered", "Up to the end of the 1st semester of 6th grade", "Up to the end of the 3rd semester of Sek (= 1st semester of 2nd Sek), also for candidates from 3rd Sek"],
            ["Calculator", "Not allowed", "Only four permitted models"],
            ["Formula booklet", "Not allowed", "Not allowed"],
          ]}
        />
      </Block>
      <Block title="Topics for the Langgymnasium">
        <h3>Numbers and variables</h3>
        <ul>
          <li>Calculating with natural numbers up to 1 million and with decimals, rounding and estimating</li>
          <li>Reducing, expanding, adding and subtracting fractions with the given denominators and writing them as decimals</li>
          <li>Divisibility rules, smart calculation, arithmetic patterns</li>
        </ul>
        <h3>Shape and space</h3>
        <ul>
          <li>Basic geometric concepts, constructions, perpendicular bisectors, coordinate system</li>
          <li>Reflecting, rotating, splitting and combining figures</li>
          <li>Perimeter and area of rectangles, volume of cuboids</li>
          <li>Views, oblique drawings and nets of cubes and cuboids</li>
        </ul>
        <h3>Quantities, functions and data</h3>
        <ul>
          <li>Converting units and calculating with quantities, including speed</li>
          <li>Proportional and simple inversely proportional relationships</li>
          <li>Proportions, mean, line charts, simple combinatorics</li>
        </ul>
      </Block>
      <Block title="Topics for the Kurzgymnasium">
        <h3>Numbers and variables</h3>
        <ul>
          <li>Arithmetic rules, prime factors, GCD and LCM, powers of ten, square roots</li>
          <li>Setting up, rearranging, expanding and factorising expressions</li>
          <li>Deriving and solving linear equations from texts, rearranging formulas</li>
        </ul>
        <h3>Quantities, functions, data and chance</h3>
        <ul>
          <li>Charts, mean, frequency and probability</li>
          <li>Percentages and proportions, proportional and inversely proportional relationships, distance-time and filling graphs</li>
        </ul>
        <h3>Geometry</h3>
        <ul>
          <li>Triangles and quadrilaterals, angles, Pythagoras, Thales</li>
          <li>Symmetries, special lines in a triangle, views and nets</li>
          <li>Volume and surface area of solids</li>
        </ul>
        <p>This scope (ZAP2) also applies if you take the exam from 3rd Sek. The more extensive requirements in the same document (ZAP3) apply to other schools, not to the Kurzgymnasium.</p>
      </Block>
      <Block title="How do you practise this content?">
        <ol>
          <li>Solve a past exam from the Canton’s archive without help. Tasks and solutions are linked on the exam pages.</li>
          <li>Sort mistakes by cause: content gap, misread, miscalculated or too little time.</li>
          <li>Practise one or two topics in a focused way each week, then mixed.</li>
        </ol>
        <p>The <Link href="/en/ratgeber/gymipruefung-mathe-beispielaufgaben">five sample tasks</Link> and the <Link href="/en/ratgeber/gymipruefung-mathe-lernplan">8-week study plan</Link> go with this.</p>
      </Block>
    </>
  );
}
