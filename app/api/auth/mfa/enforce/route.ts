import { NextRequest, NextResponse } from "next/server";

// Placeholder endpoint for future org-wide enforcement toggles if needed.
export async function GET(_req: NextRequest) {
  return NextResponse.json({ success: true, message: "MFA enforced via app flow and RLS where applicable." });
}


