/** Escape user text so it can be used safely inside a RegExp. */
export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Build a case-insensitive regex from user text, capped in length. */
export function safeSearchRegex(input: string, maxLength = 100): RegExp {
  return new RegExp(escapeRegex(input.trim().slice(0, maxLength)), "i");
}
