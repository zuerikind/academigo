/**
 * Grade arithmetic of the ZAP (weights and pass marks per the Canton of Zurich,
 * see zapSources). No imports: tests load this file directly with Node.
 */

export const passWithPrior = 4.75;
export const passWithoutPrior = 4.5;

/** Mathematics counts half, the two German parts a quarter each. */
export const examGrade = (math: number, essay: number, language: number) => math / 2 + essay / 4 + language / 4;

/** Overall grade when the school grade counts: half exam, half school. */
export const overallGrade = (exam: number, prior: number) => (exam + prior) / 2;

/** Exam grade that reaches exactly the pass mark for a given school grade. */
export const examGradeNeeded = (prior: number) => 2 * passWithPrior - prior;

export const neededRows = [4.5, 4.75, 5, 5.25, 5.5];
