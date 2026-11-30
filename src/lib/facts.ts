// Unconfirmed facts are kept in the source as [[placeholders]] so they are easy
// to find and complete (see docs/placeholders.json). Visitors never see the
// brackets: the site shows neutral wording until a real value replaces them.

const PENDING = /\[\[[^\]]*\]\]/;
const PENDING_ALL = /\s*[;,]?\s*\[\[[^\]]*\]\]/g;

/** True when a value is empty or still contains a [[placeholder]]. */
export const isPending = (value?: string | null) =>
  !value || PENDING.test(value);

/** The confirmed value, or the fallback wording while it is still pending. */
export const fact = (value: string, fallback: string) =>
  isPending(value) ? fallback : value;

/** Drops any sentence that still contains a [[placeholder]]. */
export const confirmed = (text: string) =>
  text
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => !PENDING.test(sentence))
    .join(" ")
    .trim();

/** Removes inline [[placeholder]] qualifiers from a short label. */
export const withoutPending = (text: string) =>
  text.replace(PENDING_ALL, "").trim();
