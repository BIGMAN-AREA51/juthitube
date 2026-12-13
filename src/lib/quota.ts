import { randomUUID } from "node:crypto";
import { count, eq, and, isNull } from "drizzle-orm";
import { db } from "@/db";
import { downloads } from "@/db/schema";
import { readCookie } from "@/lib/auth";

/** How many downloads a guest (not logged in) may make before login is required. */
export const GUEST_FREE_LIMIT = 2;

export const GUEST_COOKIE = "guest_id";
const GUEST_COOKIE_MAX_AGE = 365 * 24 * 60 * 60;

export type GuestContext = {
  guestId: string;
  /** True when the guest cookie was missing and must be set on the response. */
  isNewGuest: boolean;
};

export function getGuestContext(request: Request): GuestContext {
  const existing = readCookie(request, GUEST_COOKIE);
  return {
    guestId: existing || randomUUID(),
    isNewGuest: !existing,
  };
}

export function guestSetCookie(guestId: string): string {
  const isProduction = process.env.NODE_ENV === "production";
  return `${GUEST_COOKIE}=${guestId}; Path=/; Max-Age=${GUEST_COOKIE_MAX_AGE}; HttpOnly; SameSite=Lax${isProduction ? "; Secure" : ""}`;
}

/** Counts the free downloads a guest has already used, identified by the guest cookie. */
export async function countGuestDownloads(guest: GuestContext): Promise<number> {
  const rows = await db
    .select({ value: count() })
    .from(downloads)
    .where(
      and(
        isNull(downloads.userId),
        eq(downloads.isGuest, true),
        eq(downloads.guestId, guest.guestId),
      ),
    );

  return Number(rows[0]?.value ?? 0);
}
