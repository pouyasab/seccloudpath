import { NextResponse } from "next/server";
import { getClientIp } from "@/lib/clientIp";
import { honeypotField, parseContact, type ContactErrorCode } from "@/lib/contact";
import { graphMailConfig, sendGraphMail } from "@/lib/graphMail";
import { createRateLimiter } from "@/lib/rateLimit";
import { site } from "@/lib/site";

const MAX_BODY_BYTES = 32 * 1024;
const TEN_MINUTES = 10 * 60 * 1000;

const hitPerIp = createRateLimiter(5, TEN_MINUTES);
// Protects the mailbox when the abuse comes from many addresses.
const hitTotal = createRateLimiter(30, TEN_MINUTES);

function fail(
  error: ContactErrorCode,
  status: number,
  headers?: Record<string, string>
) {
  return NextResponse.json({ ok: false, error }, { status, headers });
}

/** Browsers always send Origin on POST, so other sites and simple scripts stop here. */
function isSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Reads at most MAX_BODY_BYTES. Returns null when the body is larger. */
async function readBody(req: Request): Promise<string | null> {
  if (!req.body) return "";
  const reader = req.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return fail("rejected", 403);
  if (!req.headers.get("content-type")?.startsWith("application/json")) {
    return fail("invalid_input", 415);
  }

  let body: unknown;
  try {
    const text = await readBody(req);
    if (text === null) return fail("invalid_input", 413);
    body = JSON.parse(text);
  } catch {
    return fail("invalid_input", 400);
  }

  const contact = parseContact(body);
  if (!contact) return fail("invalid_input", 400);

  // Answers with an error, not a fake success, so that a person whose browser
  // filled in the hidden field is told to send an email instead.
  if ((body as Record<string, unknown>)[honeypotField]) {
    return fail("rejected", 400);
  }

  const retryAfter = hitPerIp(getClientIp(req.headers)) || hitTotal("all");
  if (retryAfter) {
    return fail("rate_limited", 429, { "Retry-After": String(retryAfter) });
  }

  const config = graphMailConfig();
  if (!config) {
    console.error("[contact] Email is not configured");
    return fail("unavailable", 503);
  }

  const { name, email, message } = contact;
  try {
    await sendGraphMail(config, {
      to: process.env.CONTACT_TO_EMAIL || site.email,
      replyTo: email,
      subject: `Ny henvendelse fra ${name}`,
      text: [`Navn: ${name}`, `E-post: ${email}`, "", "Melding:", message].join("\n")
    });
  } catch (error) {
    console.error("[contact] Email failed:", (error as Error)?.message);
    return fail("unavailable", 502);
  }

  return NextResponse.json({ ok: true });
}
