export const dynamic = "force-dynamic";

/** Used by the container health check and by external monitoring. */
export function GET() {
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
