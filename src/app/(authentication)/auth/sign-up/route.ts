import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";

import { signupFormSchema } from "@/app/(authentication)/signup/_components/schema";
import validateFormData from "@/helpers/validateFormData";
import { siteUrl } from "@/constants/siteUrl";

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });

  // Get form fields
  const { name, email, password, confirmPassword } = await request.json();

  // Server side form validation
  const { errors } = validateFormData(signupFormSchema, {
    name,
    email,
    password,
    confirmPassword,
  });

  // If there are validation errors, return a JSON response with the errors and a 401 status.
  if (errors) {
    return NextResponse.json({ errors }, { status: 401 });
  }

  const emailRedirectTo = `${siteUrl}/auth/callback`;

  // Attempt to sign up the user with the provided email and password using Supabase's signUp method.
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: name,
      },
      emailRedirectTo,
    },
  });

  const isAlreadyRegistered =
    error?.message?.toLowerCase().includes("already registered") ||
    (data?.user && data.user.identities && data.user.identities.length === 0);

  if (isAlreadyRegistered) {
    const { error: resendError } = await supabase.auth.resend({
      type: "signup",
      email,
      options: {
        emailRedirectTo,
      },
    });

    await supabase.auth.signOut();

    if (resendError) {
      const msg = resendError.message.toLowerCase();

      if (
        msg.includes("already confirmed") ||
        msg.includes("already verified")
      ) {
        return NextResponse.json(
          {
            errors: {
              email:
                "Tu correo electrónico ya se encuentra registrado y verificado. Por favor inicia sesión.",
            },
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        {
          errors: {
            email: resendError.message,
          },
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Tu correo ya estaba registrado pero no había sido verificado. Te hemos reenviado el enlace de confirmación a tu correo.",
    });
  }

  // If there is another error during sign-up
  if (error) {
    return NextResponse.json(
      {
        errors: {
          email: error.message,
        },
      },
      { status: 401 },
    );
  }

  // Ensure new user session is signed out so they must wait for activation
  await supabase.auth.signOut();

  // If sign-up is successful, return a JSON response indicating success.
  return NextResponse.json({
    success: true,
    message:
      "Cuenta creada exitosamente. Tu cuenta está pendiente de aprobación por un administrador.",
  });
}
