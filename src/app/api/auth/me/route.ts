import { getCurrentUser } from "@/lib/auth";
import {
  GUEST_FREE_LIMIT,
  countGuestDownloads,
  getGuestContext,
  guestSetCookie,
} from "@/lib/quota";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Returns the logged-in user (or null) and the download usage for this visitor.
 * Guests get a `remaining` count out of GUEST_FREE_LIMIT; logged-in users are unlimited.
 */
export async function GET(request: Request) {
  const user = await getCurrentUser();
  const guest = getGuestContext(request);

  const headers: Record<string, string> = {};
  if (guest.isNewGuest) headers["Set-Cookie"] = guestSetCookie(guest.guestId);

  if (user) {
    return Response.json(
      { user, usage: { unlimited: true, used: null, limit: null, remaining: null } },
      { headers },
    );
  }

  const used = await countGuestDownloads(guest);
  return Response.json(
    {
      user: null,
      usage: {
        unlimited: false,
        used,
        limit: GUEST_FREE_LIMIT,
        remaining: Math.max(0, GUEST_FREE_LIMIT - used),
      },
    },
    { headers },
  );
}
