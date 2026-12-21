export const ASSISTANT_EVENT = "caterpro:open-assistant";

/** Opens the floating CaterPro Assistant, optionally pre-filling a question. */
export function openAssistant(prompt?: string) {
  window.dispatchEvent(new CustomEvent(ASSISTANT_EVENT, { detail: { prompt } }));
}
