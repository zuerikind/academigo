/**
 * Details for Impressum and Datenschutzerklärung. Only confirmed values.
 * As long as a required field is empty, both pages answer 404 and the footer
 * shows no link to them.
 */
export const legal = {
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

export const legalReady = [legal.operator, legal.street, legal.city, legal.mailbox, legal.retention, legal.approved].every(Boolean);
