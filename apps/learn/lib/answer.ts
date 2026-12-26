/**
 * Rules the answer form and the save actions must agree on. No server imports:
 * the form runs in the browser.
 */

/** Longest answer the save actions accept, in UTF-16 units. Longer is refused, never cut. */
export const MAX_ANSWER_CHARS = 20_000;

/**
 * The form an answer is stored, compared and counted in. Submitting a form
 * turns each line break into two characters, so without this a multi-line
 * answer would be longer on the server than the count its author was shown.
 */
export function normalizeAnswer(value: string): string {
  return value.replace(/\r\n?/g, '\n').trim();
}
