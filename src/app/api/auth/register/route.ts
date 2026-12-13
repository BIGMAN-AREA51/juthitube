import { db } from "@/db";
import { users } from "@/db/schema";
import {
  createSession,
  hashPassword,
  sessionSetCookie,
} from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function isUniqueViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const direct = (error as { code?: string }).code;
  const cause = (error as { cause?: { code?: string } }).cause?.code;
  return direct === "23505" || cause === "23505";
}

export async function POST(request: Request) {
  let body: { name?: unknown; email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (name.length < 2 || name.length > 60) {
    return Response.json({ error: "নাম কমপক্ষে ২ অক্ষর হতে হবে।" }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "সঠিক email দিন।" }, { status: 400 });
  }
  if (password.length < 6 || password.length > 200) {
    return Response.json({ error: "Password কমপক্ষে ৬ অক্ষর হতে হবে।" }, { status: 400 });
  }

  try {
    const passwordHash = await hashPassword(password);
    const [user] = await db
      .insert(users)
      .values({ name, email, passwordHash })
      .returning({ id: users.id, name: users.name, email: users.email });

    const { token, maxAge } = await createSession(user.id);

    return Response.json(
      { user },
      {
        status: 201,
        headers: { "Set-Cookie": sessionSetCookie(token, maxAge) },
      },
    );
  } catch (error) {
    if (isUniqueViolation(error)) {
      return Response.json(
        { error: "এই email দিয়ে আগেই account খোলা আছে। Login করুন।" },
        { status: 409 },
      );
    }
    console.error("[api/auth/register]", error);
    return Response.json({ error: "Account তৈরি করা যায়নি।" }, { status: 500 });
  }
}
