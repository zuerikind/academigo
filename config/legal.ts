/**
 * Details for Impressum and Datenschutzerklärung. Only confirmed values.
 * As long as a required field is empty, production answers 404 on both pages and
 * the footer shows no link to them. Protected Vercel previews show them as a draft.
 */
const details = {
  /** Name of the person or company running the site. Required. */
  operator: "",
  /** e.g. "Einzelunternehmen"; leave empty if there is nothing to state. */
  legalForm: "",
  /** Street and number. Required. */
  street: "",
  /** Postcode and town. Required. */
  city: "",
  email: "omid@academigo.xyz",
  /** Shown only if set. */
  phone: "",
  /** UID / commercial register number, if any. */
  uid: "",
  /** Provider of the mailbox. Required. */
  mailbox: "",
  /** How long enquiries are kept, e.g. "12 Monate". Required. */
  retention: "",
  /** Date of approval, e.g. "5. Dezember 2026". Required. */
  approved: "",
};

const required = ["operator", "street", "city", "mailbox", "retention", "approved"] as const;

export const legalReady = required.every((key) => details[key]);
export const legalDraft = !legalReady && process.env.VERCEL_ENV === "preview";
export const legalVisible = legalReady || legalDraft;

/** In a draft, missing required details are marked instead of left blank. */
export const legal = legalDraft
  ? { ...details, ...Object.fromEntries(required.filter((key) => !details[key]).map((key) => [key, "[noch offen]"])) }
  : details;
