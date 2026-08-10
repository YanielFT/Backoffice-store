"use client";

import { FaGithub } from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";
import { createBrowserClient } from "@supabase/ssr";

import { Button } from "@/components/ui/button";
import { siteUrl } from "@/constants/siteUrl";

type AuthProvider = "github" | "google";

type Props = {
  authType?: "Iniciar sesión" | "Registrarte";
};

export default function AuthProviders({ authType = "Iniciar sesión" }: Props) {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Handle authentication with OAuth providers.
  const handleAuth = (authProvider: AuthProvider) => {
    supabase.auth.signInWithOAuth({
      provider: authProvider,
      options: {
        redirectTo: `${siteUrl}/auth/callback`, // Redirect URL after authentication
      },
    });
  };

  return (
    <div className="space-y-4 mb-10">
      <Button
        onClick={() => handleAuth("google")}
        variant="secondary"
        className="w-full min-h-14"
      >
        <FcGoogle className="mr-3 size-4" />
        {authType} con Google
      </Button>
    </div>
  );
}
