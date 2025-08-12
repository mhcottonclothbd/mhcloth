import { supabaseAdmin } from "@/lib/supabase";
import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";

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

    const body = (await req.json().catch(() => ({}))) as { otp?: string };
    const otp = body?.otp ?? "";

    // Require stage cookie
    const stageCookie = req.cookies.get("admin_login_stage")?.value;
    if (!stageCookie) {
      return NextResponse.json(
        { success: false, error: "Password step required" },
        { status: 401 }
      );
    }

    // Fetch session
    const { data: session, error: sessErr } = await supabaseAdmin
      .from("admin_sessions")
      .select("id, username, stage, expires_at")
      .eq("id", stageCookie)
      .maybeSingle();

    if (sessErr || !session || session.stage !== "password_ok" || new Date(session.expires_at) < new Date()) {
      return NextResponse.json(
        { success: false, error: "Session expired or invalid" },
        { status: 401 }
      );
    }

    // Load credentials
    const { data: cred } = await supabaseAdmin
      .from("admin_credentials")
      .select("otp_salt, otp_hash, is_active")
      .eq("username", session.username)
      .maybeSingle();

    if (!cred || !cred.is_active) {
      return NextResponse.json(
        { success: false, error: "Account inactive" },
        { status: 403 }
      );
    }

    const provided = sha256Hex(`${cred.otp_salt}${otp}`);
    const ok = provided === cred.otp_hash;

    if (!ok) {
      return NextResponse.json(
        { success: false, error: "Invalid OTP" },
        { status: 401 }
      );
    }

    // Promote session -> authenticated and clear stage cookie, set admin_session cookie
    const twoHours = 2 * 60 * 60 * 1000;
    await supabaseAdmin
      .from("admin_sessions")
      .update({ stage: "authenticated", expires_at: new Date(Date.now() + twoHours).toISOString() })
      .eq("id", session.id);

    const res = NextResponse.json({ success: true });
    res.cookies.set({
      name: "admin_login_stage",
      value: "",
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
      maxAge: 0,
    });
    res.cookies.set({
      name: "admin_session",
      value: `v1:${session.username}`,
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
      maxAge: twoHours / 1000,
    });
    return res;
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed" },
      { status: 500 }
    );
  }
}


