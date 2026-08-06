import { createMiddlewareClient } from "@supabase/auth-helpers-nextjs";
import { NextRequest, NextResponse } from "next/server";

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const authRoutes = [
    "/login",
    "/signup",
    "/forgot-password",
    "/update-password",
  ];

  const isAuthRoute = authRoutes.includes(req.nextUrl.pathname);
  const isLoggedIn = !!session?.user;

  if (isLoggedIn) {
    const { data: staff } = await supabase
      .from("staff")
      .select("status")
      .eq("id", session.user.id)
      .single();

    const isActive = staff?.status === "active";

    if (!isActive) {
      await supabase.auth.signOut();
      if (isAuthRoute) {
        return res;
      }
      const loginUrl = new URL("/login", req.url);
      const errorParam = staff?.status === "disabled" ? "account_disabled" : "pending_activation";
      loginUrl.searchParams.set("error", errorParam);
      return NextResponse.redirect(loginUrl);
    }

    if (isAuthRoute) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  if (!isLoggedIn && !isAuthRoute) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("redirect_to", req.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return res;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|auth|.*\\..*).*)"],
};
