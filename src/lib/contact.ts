/** Shared by the contact form (client) and /api/contact (server). */
export const contactLimits = {
  name: 100,
  email: 254,
  message: 5000
} as const;

/** Hidden field that people never see. Only bots fill it in. */
export const honeypotField = "contact_ref";

export type ContactErrorCode =
  | "invalid_input"
  | "rejected"
  | "rate_limited"
  | "unavailable";

type ContactInput = { name: string; email: string; message: string };

const EMAIL =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

function singleLine(value: string) {
  return value.replace(/[\p{Cc}\u2028\u2029]+/gu, " ").trim();
}

function multiLine(value: string) {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[^\P{Cc}\n\t]/gu, "")
    .trim();
}

/** Returns cleaned input, or null when anything is missing, too long or malformed. */
export function parseContact(body: unknown): ContactInput | null {
  if (typeof body !== "object" || body === null) return null;
  const raw = body as Record<string, unknown>;
  if (
    typeof raw.name !== "string" ||
    typeof raw.email !== "string" ||
    typeof raw.message !== "string"
  ) {
    return null;
  }

  const name = singleLine(raw.name);
  const email = raw.email.trim();
  const message = multiLine(raw.message);

  if (!name || name.length > contactLimits.name) return null;
  if (email.length > contactLimits.email || !EMAIL.test(email)) return null;
  if (!message || message.length > contactLimits.message) return null;

  return { name, email, message };
}
