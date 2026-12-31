/** Escapes text so it can be used literally inside a regular expression. */
export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
