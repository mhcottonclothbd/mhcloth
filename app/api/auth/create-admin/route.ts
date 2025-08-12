import { supabaseAdmin } from "@/lib/supabase";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json({ success: false, error: "Service key not configured" }, { status: 500 });
    }
    const { email: bodyEmail, password: bodyPassword } = await req.json().catch(() => ({} as any));
    const email = (typeof bodyEmail === 'string' && bodyEmail.includes('@')) ? bodyEmail : process.env.ADMIN_EMAIL || "mhcottonclothbd@gmail.com";
    let passwordFromBody: string | undefined = typeof bodyPassword === 'string' ? bodyPassword : undefined;
    try {
      const body = await req.json();
      if (body && typeof body.password === 'string' && body.password.trim().length >= 6) {
        passwordFromBody = body.password.trim();
      }
    } catch {}
    const password = passwordFromBody || process.env.ADMIN_PASSWORD || "ChangeMe_123!";

    const { data: list } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
    const existing = list?.users?.find((u: any) => u.email?.toLowerCase() === email.toLowerCase());
    if (existing) {
      await supabaseAdmin.auth.admin.updateUserById(existing.id, {
        email_confirm: true,
        user_metadata: { ...(existing.user_metadata || {}), is_admin: true },
      });
      // If a password is provided, update it as well
      if (passwordFromBody) {
        await supabaseAdmin.auth.admin.updateUserById(existing.id, { password });
      }
      return NextResponse.json({ success: true, message: "Admin exists and updated." });
    }

    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { is_admin: true, role: "admin" },
    });
    if (error) throw error;
    return NextResponse.json({ success: true, data });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e?.message || "Failed" }, { status: 500 });
  }
}


