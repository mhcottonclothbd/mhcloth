import { supabaseAdmin } from "@/lib/supabase";
import { NextRequest, NextResponse } from "next/server";

export async function POST(_req: NextRequest) {
  try {
    if (!supabaseAdmin) {
      return NextResponse.json({ success: false, error: "Service key not configured" }, { status: 500 });
    }
    const email = "mhcottonclothbd@gmail.com";
    const password = process.env.ADMIN_PASSWORD || "ChangeMe_123!";

    const { data: list } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
    const existing = list?.users?.find((u: any) => u.email?.toLowerCase() === email.toLowerCase());
    if (existing) {
      await supabaseAdmin.auth.admin.updateUserById(existing.id, {
        email_confirm: true,
        user_metadata: { ...(existing.user_metadata || {}), is_admin: true },
      });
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


