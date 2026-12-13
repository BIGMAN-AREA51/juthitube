import { deleteSession, readCookie, sessionClearCookie, SESSION_COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const token = readCookie(request, SESSION_COOKIE);
  if (token) {
    await deleteSession(token).catch(() => undefined);
  }

  return Response.json(
    { ok: true },
    { headers: { "Set-Cookie": sessionClearCookie() } },
  );
}
