import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse, type NextRequest } from "next/server";
import { validateWaitlistInput, type WaitlistEntry } from "@/lib/waitlist";

export const runtime = "nodejs";

// POST /api/waitlist — join the waitlist.
// Body: { name, email, company, project_type: "new" | "existing",
//         description?, language? }
// 201 { ok: true, id } on success.
// 409 { ok: false, error: "duplicate" } when the email is already on the list.
// 400 { ok: false, error } on invalid input.
// 503 when the D1 binding is missing (local dev without wrangler, or a
// deploy without the database bound).
export async function POST(req: NextRequest) {
  const { env } = getCloudflareContext();
  const db = (env as unknown as { DB?: D1Database }).DB;
  if (!db) {
    return NextResponse.json(
      { ok: false, error: "database_not_configured" },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }

  // Honeypot: bots fill it, humans never see it.
  if (
    body &&
    typeof body === "object" &&
    typeof (body as Record<string, unknown>).website === "string" &&
    ((body as Record<string, unknown>).website as string).trim() !== ""
  ) {
    return NextResponse.json({ ok: true, id: null }, { status: 201 });
  }

  const result = validateWaitlistInput(body);
  if ("error" in result) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: 400 },
    );
  }
  const input = result.input;

  const existing = await db
    .prepare("SELECT id FROM waitlist WHERE email = ?1")
    .bind(input.email)
    .first<{ id: string }>();
  if (existing) {
    return NextResponse.json(
      { ok: false, error: "duplicate" },
      { status: 409 },
    );
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  try {
    await db
      .prepare(
        `INSERT INTO waitlist
           (id, name, email, company, project_type, description, language, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`,
      )
      .bind(
        id,
        input.name,
        input.email,
        input.company,
        input.project_type,
        input.description,
        input.language,
        createdAt,
      )
      .run();
  } catch (err) {
    // A race between the SELECT above and the INSERT can still hit the
    // UNIQUE(email) constraint; report it as a duplicate, not a 500.
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes("UNIQUE constraint failed")) {
      return NextResponse.json(
        { ok: false, error: "duplicate" },
        { status: 409 },
      );
    }
    throw err;
  }

  return NextResponse.json({ ok: true, id }, { status: 201 });
}

// GET /api/waitlist — list sign-ups, newest first. Protected by the admin
// token: send `Authorization: Bearer <ADMIN_TOKEN>`.
// 401 without a matching token. Never expose the token in a URL.
export async function GET(req: NextRequest) {
  const { env } = getCloudflareContext();
  const adminToken = (env as unknown as { ADMIN_TOKEN?: string }).ADMIN_TOKEN;
  const auth = req.headers.get("authorization") ?? "";
  if (!adminToken || auth !== `Bearer ${adminToken}`) {
    return NextResponse.json(
      { ok: false, error: "unauthorized" },
      { status: 401 },
    );
  }

  const db = (env as unknown as { DB?: D1Database }).DB;
  if (!db) {
    return NextResponse.json(
      { ok: false, error: "database_not_configured" },
      { status: 503 },
    );
  }

  const { results } = await db
    .prepare(
      `SELECT id, name, email, company, project_type, description, language, created_at
       FROM waitlist ORDER BY created_at DESC LIMIT 1000`,
    )
    .all<WaitlistEntry>();

  return NextResponse.json({ ok: true, count: results.length, entries: results });
}
