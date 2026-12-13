import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  createSession,
  sessionSetCookie,
  verifyPassword,
} from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: { email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return Response.json({ error: "Email ও password দিন।" }, { status: 400 });
  }

  try {
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        passwordHash: users.passwordHash,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    const valid = user ? await verifyPassword(password, user.passwordHash) : false;
    if (!user || !valid) {
      return Response.json(
        { error: "Email বা password ভুল হয়েছে।" },
        { status: 401 },
      );
    }

    const { token, maxAge } = await createSession(user.id);

    return Response.json(
      { user: { id: user.id, name: user.name, email: user.email } },
      { headers: { "Set-Cookie": sessionSetCookie(token, maxAge) } },
    );
  } catch (error) {
    console.error("[api/auth/login]", error);
    return Response.json({ error: "Login করা যায়নি।" }, { status: 500 });
  }
}
