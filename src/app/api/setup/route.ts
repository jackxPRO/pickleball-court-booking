import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * One-time setup: creates the initial admin account.
 * Only runs while there are ZERO admins (safe to leave in place).
 *
 * Visit  GET /api/setup  once after configuring env + running schema.sql.
 *
 * Default credentials (change the password after first login):
 *   email:    admin@5pointpickleball.com
 *   password: Jason@11
 */
const ADMIN_EMAIL = "admin@5pointpickleball.com";
const ADMIN_PASSWORD = "Jason@11";

export async function GET() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return NextResponse.json(
      { ok: false, error: "Supabase env vars are not configured." },
      { status: 500 }
    );
  }

  const supabase = createAdminClient();

  // Guard: only allow when no admins exist yet.
  const { count, error: countErr } = await supabase
    .from("admins")
    .select("*", { count: "exact", head: true });

  if (countErr) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Could not read the admins table. Did you run supabase/schema.sql?",
        detail: countErr.message,
      },
      { status: 500 }
    );
  }

  if ((count ?? 0) > 0) {
    return NextResponse.json({
      ok: true,
      message: "Admin already set up. Log in at /admin/login.",
    });
  }

  // Create the auth user
  const { data: created, error: createErr } =
    await supabase.auth.admin.createUser({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      email_confirm: true,
    });

  if (createErr || !created.user) {
    return NextResponse.json(
      { ok: false, error: createErr?.message ?? "Could not create user." },
      { status: 500 }
    );
  }

  const { error: rowErr } = await supabase.from("admins").insert({
    user_id: created.user.id,
    email: ADMIN_EMAIL,
    full_name: "5PPK Administrator",
    role: "super_admin",
  });

  if (rowErr) {
    await supabase.auth.admin.deleteUser(created.user.id);
    return NextResponse.json(
      { ok: false, error: rowErr.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    message:
      "Admin created. Log in at /admin/login with admin@5pointpickleball.com. Please change the password after first login.",
  });
}
