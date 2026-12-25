/** JSON for a <script> tag. Escaping "<" stops user text from closing the tag. */
export function jsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
