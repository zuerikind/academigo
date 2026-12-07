import Link from "next/link";
import { Block, Example } from "@/components/gymi/blocks";
import { Rich } from "@/components/gymi/Rich";

// English copy of data/beispielaufgaben.ts (shown in articles); the German data feeds the check and tests.
const examples = [
  {
    level: "Langgymnasium",
    title: "The barrel",
    task: "A barrel is {2/3} full. After taking out 18 litres, it is half full. How many litres does the barrel hold?",
    steps: ["The difference between {2/3} and {1/2} is the litres taken out.", "{2/3} − {1/2} = {4/6} − {3/6} = {1/6}.", "{1/6} of the barrel is 18 litres, so the whole barrel holds 6 · 18 = 108 litres.", "Check: {2/3} of 108 is 72, minus 18 is 54, which is half."],
    trap: "The 18 litres are not {1/3} of the barrel. First find out which fraction was taken out.",
  },
  {
    level: "Langgymnasium",
    title: "The bike ride",
    task: "Nora cycles 5 km in 20 minutes. She sets off at 16:25 and has to cover 12 km. How long does the ride take at the same speed, and when does she arrive?",
    steps: ["Nora needs 20 : 5 = 4 minutes for 1 km.", "For 12 km she needs 12 · 4 = 48 minutes.", "16:25 plus 48 minutes gives 17:13."],
    trap: "With clock times, an hour has 60 minutes: 16:25 plus 48 is not 16:73.",
  },
  {
    level: "Langgymnasium",
    title: "The painted cube",
    task: "A large cube with an edge length of 3 cm is built from small cubes with an edge length of 1 cm and painted red all over the outside. How many small cubes have exactly two red faces?",
    steps: ["The large cube is made of 3 · 3 · 3 = 27 small cubes.", "The cubes in the middle of an edge have exactly two red faces. Corner cubes have three.", "A cube has 12 edges, each with one such middle piece: 12 cubes."],
    trap: "Corner cubes are easily counted by mistake, but they have three red faces.",
  },
  {
    level: "Kurzgymnasium",
    title: "Mother and son",
    task: "A mother is three times as old as her son today. In 12 years she will be twice as old as he is. How old is the son today?",
    steps: ["The son's age today: s. The mother's age: 3s.", "In 12 years: 3s + 12 = 2 · (s + 12).", "3s + 12 = 2s + 24, so s = 12.", "Check: today 12 and 36, in 12 years 24 and 48."],
    trap: "The 12 years must be added for both people, and the bracket is needed.",
  },
  {
    level: "Kurzgymnasium",
    title: "Up and down again",
    task: "A bike costs CHF 240. The price is raised by 25 % and later reduced by 20 %. What does the bike cost in the end?",
    steps: ["After the increase: 240 · 1.25 = 300 francs.", "After the reduction: 300 · 0.80 = 240 francs.", "The bike costs CHF 240 again."],
    trap: "25 % and 20 % refer to different base values. They must not be combined to “plus 5 %”.",
  },
];

export default function Body() {
  return (
    <>
      <Block title="How to use the tasks">
        <p>Work them out on paper first, then open the worked solution. The tasks were written by Academigo and are not original ZAP tasks. Do the Langgymnasium tasks without a calculator.</p>
      </Block>
      {examples.map((example, i) => (
        <Block key={example.title} title={`Task ${i + 1}: ${example.title} (${example.level})`}>
          <Example locale="en" title="Task" task={example.task} steps={example.steps} />
          <p><strong>Typical trap:</strong> <Rich text={example.trap} /></p>
        </Block>
      ))}
      <Block title="And the original exams?">
        <p>The Canton of Zurich publishes past entrance exams with solutions on the exam pages linked under the sources below (in German). For a short check of where you stand, there is the <Link href="/en/gymi-mathe-check">maths check with more tasks</Link>.</p>
      </Block>
    </>
  );
}
