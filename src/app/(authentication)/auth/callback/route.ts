import { createServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  // The `/auth/callback` route is required for the server-side auth flow.
  // It exchanges an auth code for the user's session.
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  if (code) {
    const supabase = await createServerClient();
    const { data } = await supabase.auth.exchangeCodeForSession(code);

    if (data?.user) {
      const { data: staff } = await supabase
        .from("staff")
        .select("status")
        .eq("id", data.user.id)
        .single();

      if (!staff || staff.status === "pending") {
        await supabase.auth.signOut();
        return NextResponse.redirect(`${requestUrl.origin}/login?error=pending_activation`);
      }

      if (staff.status === "disabled") {
        await supabase.auth.signOut();
        return NextResponse.redirect(`${requestUrl.origin}/login?error=account_disabled`);
      }

      if (staff.status !== "active") {
        await supabase.auth.signOut();
        return NextResponse.redirect(`${requestUrl.origin}/login?error=not_active`);
      }
    }
  }

  // URL to redirect to after sign in process completes
  return NextResponse.redirect(requestUrl.origin);
}
