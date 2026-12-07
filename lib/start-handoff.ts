/**
 * One-time note from the English hand-over page to the German check: "the visitor pressed
 * Start". Level and time only, no answers. Read once, then deleted, so a reload, the back
 * button or a direct visit never starts an attempt.
 */
const key = "academigo-check-start";
const maxAgeMs = 15_000;


export function giveStartHandoff(level: string) {
  try {
    sessionStorage.setItem(key, `${level}|${Date.now()}`);
  } catch {
    // Storage blocked: the visitor lands on the normal intro and presses "Check starten".
  }
}

export function takeStartHandoff(level: string): boolean {
  try {
    const note = sessionStorage.getItem(key);
    if (note === null) return false;
    sessionStorage.removeItem(key);
    const [noted, time] = note.split("|");
    return noted === level && Date.now() - Number(time) < maxAgeMs;
  } catch {
    return false;
  }
}
