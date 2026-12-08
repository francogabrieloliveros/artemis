const TEXT_INPUT_TYPES = new Set([
  "text",
  "number",
  "search",
  "email",
  "url",
  "password",
]);

export function isTypingTarget(target: EventTarget | null): boolean {
  if (target instanceof HTMLTextAreaElement) return true;
  if (target instanceof HTMLInputElement) {
    return TEXT_INPUT_TYPES.has(target.type);
  }
  return false;
}
