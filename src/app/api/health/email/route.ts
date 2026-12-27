import { checkGraphMail } from "@/lib/graphMail";

export const dynamic = "force-dynamic";

const HOUR = 60 * 60 * 1000;
let cached: { ok: Promise<boolean>; expiresAt: number } | undefined;

async function check() {
  // One retry, so that a short network drop does not send an alert.
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      await checkGraphMail();
      return true;
    } catch (error) {
      console.error("[health] Email check failed:", (error as Error)?.message);
    }
  }
  return false;
}

/**
 * Tells external monitoring if the contact form can sign in to Microsoft. Sends
 * no email. The answer is reused, so visitors cannot trigger many sign-ins.
 */
export async function GET() {
  if (!cached || cached.expiresAt <= Date.now()) {
    const entry = { ok: check(), expiresAt: Date.now() + 6 * HOUR };
    cached = entry;
    // Look again soon after a failure, so that the alert clears when it is fixed.
    if (!(await entry.ok)) entry.expiresAt = Date.now() + HOUR / 12;
  }
  const ok = await cached.ok;
  return Response.json(
    { ok },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } }
  );
}
