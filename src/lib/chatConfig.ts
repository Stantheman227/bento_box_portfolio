// Shared between the chat UI and the Edge function (api/chat.ts).

/** Max characters per visitor message — enforced in the input and on the server. */
export const CHAT_MAX_MESSAGE_CHARS = 500

/** Human-readable labels for the agent's tool steps, shown live in the chat. */
export const CHAT_TOOL_LABELS: Record<string, string> = {
  listProjects: 'Projekte laden',
  getExperience: 'Werdegang lesen',
  getContactInfo: 'Verfügbarkeit prüfen',
}
