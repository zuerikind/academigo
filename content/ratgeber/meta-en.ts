/** English overrides for meta.ts, keyed by slug. No runtime imports. */
export const topicEn = { "Prüfung": "Exam", "Mathematik": "Mathematics", "Planung": "Planning" } as const;

type En = { title: string; seoTitle: string; description: string; cta: { title: string; text: string; label: string } };

const check = {
  title: "Where does your child stand in maths?",
  text: "10 tasks per exam level, free and without an account.",
  label: "Maths check: choose a level",
};

export const articlesEn: Record<string, En> = {
  "gymipruefung-zuerich-termine": {
    title: "Gymi exam Zurich 2027: dates, registration and exam day",
    seoTitle: "Gymi exam Zurich 2027: dates and registration",
    description: "When is the 2027 Gymi entrance exam (ZAP) in Zurich? Exam day, registration deadline, fee, schedule and grades for the Langgymnasium and Kurzgymnasium, with links to the Canton.",
    cta: check,
  },
  "langgymnasium-oder-kurzgymnasium": {
    title: "Langgymnasium or Kurzgymnasium: what parents in Zurich should know",
    seoTitle: "Langgymnasium or Kurzgymnasium in Zurich?",
    description: "Long-term or short-term Gymnasium in the Canton of Zurich: entry point, duration, exam, grades and questions that help with the decision.",
    cta: { title: "Both paths in detail", text: "Exam day, sample tasks and offers for each exam level.", label: "Choose an exam level" },
  },
  "gymipruefung-mathe-stoff": {
    title: "What is on the Gymi exam in maths?",
    seoTitle: "Gymi exam maths Zurich: what is covered?",
    description: "The ZAP maths content in the Canton of Zurich for the Langgymnasium and Kurzgymnasium: topics, duration, permitted aids and how to practise.",
    cta: check,
  },
  "gymipruefung-mathe-beispielaufgaben": {
    title: "Gymi exam maths: five original sample tasks with worked solutions",
    seoTitle: "Gymi exam maths: 5 sample tasks with solutions",
    description: "Five original maths tasks for the Zurich Gymi exam, three for the Langgymnasium and two for the Kurzgymnasium, each with a detailed worked solution.",
    cta: check,
  },
  "gymipruefung-mathe-lernplan": {
    title: "Eight weeks to the Gymi exam: a maths study plan",
    seoTitle: "8-week study plan for the Gymi exam in maths",
    description: "A maths study plan for the last eight weeks before the ZAP on 8 March 2027, with weekly topics for the Langgymnasium and Kurzgymnasium.",
    cta: { title: "Get support with the plan", text: "1:1 lessons to prepare, online or in Zurich.", label: "View private tutoring" },
  },
  "gymivorbereitung-kurs-privatunterricht-selbststudium": {
    title: "Prep course, private tutoring or studying alone: what suits my child?",
    seoTitle: "Gymi prep course, private tutoring or self-study?",
    description: "A comparison for parents: when does a prep course fit, when private tutoring, and when is practising alone enough for the Gymi exam?",
    cta: { title: "Private tutoring for Gymi preparation", text: "How it works, the tutor and prices.", label: "View private tutoring" },
  },
  "alte-gymipruefungen-ueben": {
    title: "How to practise and review past Gymi exams properly",
    seoTitle: "Practising past Gymi exams and reviewing them well",
    description: "How to turn a past ZAP into a useful trial run: timing and aids, sorting mistakes by cause and putting the result in perspective.",
    cta: check,
  },
  "gymipruefung-note-berechnen": {
    title: "Gymi exam Zurich: what grade does my child need?",
    seoTitle: "Gymi exam Zurich: what grade is needed?",
    description: "Exam grade, prior-performance grade and pass mark of the ZAP for the Langgymnasium and Kurzgymnasium, with worked examples.",
    cta: { title: "Where is practising worth it?", text: "Maths counts for half. The maths check points to first topics to practise.", label: "Maths check: choose a level" },
  },
};
