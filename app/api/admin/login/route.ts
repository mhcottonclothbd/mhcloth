import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import crypto from "node:crypto";

type AdminCredentialsRow = {
  id: string;
  username: string;
  password_salt: string;
  password_hash: string;
  otp_salt: string;
  otp_hash: string;
  is_active: boolean;
};

type AdminLockRow = {
  username: string;
  failed_count: number;
  locked_until: string | null;
};

function sha256Hex(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export async function POST(req: NextRequest) {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json(
        { success: false, error: "Service key not configured" },
        { status: 500 }
      );
    }

    const { username: rawUsername, password: rawPassword } = (await req.json().catch(() => ({}))) as {
      username?: string;
      password?: string;
    };

    const username = (rawUsername || "").trim();
    const password = rawPassword ?? "";

    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: "Username and password are required" },
        { status: 400 }
      );
    }

    // Check lock status
    const { data: lockRow } = await supabaseAdmin
      .from("admin_locks")
      .select("username, failed_count, locked_until")
      .eq("username", username)
      .maybeSingle<AdminLockRow>();

    const now = new Date();
    if (lockRow?.locked_until && new Date(lockRow.locked_until) > now) {
      return NextResponse.json(
        {
          success: false,
          error: "Account temporarily locked. Try again later.",
          locked_until: lockRow.locked_until,
        },
        { status: 423 }
      );
    }

    // Fetch credentials
    const { data: cred, error: credErr } = await supabaseAdmin
      .from("admin_credentials")
      .select("id, username, password_salt, password_hash, otp_salt, otp_hash, is_active")
      .eq("username", username)
      .maybeSingle<AdminCredentialsRow>();

    if (credErr) {
      return NextResponse.json(
        { success: false, error: credErr.message },
        { status: 500 }
      );
    }

    const expectedHash = cred ? cred.password_hash : "";
    const salt = cred ? cred.password_salt : "";
    const providedHash = salt ? sha256Hex(`${salt}${password}`) : "";

    const passwordOk = Boolean(cred && cred.is_active && providedHash === expectedHash);

    if (!passwordOk) {
      // Increment failed count and maybe lock for 1 day after 3 failures
      const nextFailed = (lockRow?.failed_count ?? 0) + 1;
      const shouldLock = nextFailed >= 3;
      const lockedUntil = shouldLock
        ? new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString()
        : null;

      await supabaseAdmin
        .from("admin_locks")
        .upsert(
          {
            username,
            failed_count: shouldLock ? 0 : nextFailed,
            locked_until: lockedUntil,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "username" }
        );

      return NextResponse.json(
        {
          success: false,
          error: shouldLock
            ? "Too many attempts. Locked for 24 hours."
            : "Invalid username or password",
          locked_until: lockedUntil ?? undefined,
          attempts_left: shouldLock ? 0 : Math.max(0, 3 - nextFailed),
        },
        { status: 401 }
      );
    }

    // Reset failed count on success
    await supabaseAdmin
      .from("admin_locks")
      .upsert({ username, failed_count: 0, locked_until: null, updated_at: new Date().toISOString() }, { onConflict: "username" });

    // Create short-lived session for OTP stage (10 minutes)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    const { data: sessionRow, error: sessErr } = await supabaseAdmin
      .from("admin_sessions")
      .insert({ username, stage: "password_ok", expires_at: expiresAt })
      .select("id")
      .single();

    if (sessErr) {
      return NextResponse.json(
        { success: false, error: sessErr.message },
        { status: 500 }
      );
    }

    const res = NextResponse.json({ success: true });
    res.cookies.set({
      name: "admin_login_stage",
      value: String(sessionRow.id),
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
      maxAge: 10 * 60, // 10 minutes
    });
    return res;
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed" },
      { status: 500 }
    );
  }
}


