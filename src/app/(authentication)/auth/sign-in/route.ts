import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";

import { loginFormSchema } from "@/app/(authentication)/login/_components/schema";
import validateFormData from "@/helpers/validateFormData";

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });

  // Get form fields
  const { email, password } = await request.json();

  // Server side form validation
  const { errors } = validateFormData(loginFormSchema, {
    email,
    password,
  });

  // If there are validation errors, return a JSON response with the errors and a 401 status.
  if (errors) {
    return NextResponse.json({ errors }, { status: 401 });
  }

  // Attempt to sign in the user with the provided email and password using Supabase's signInWithPassword method.
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  // If there is an error during sign-in, return a JSON response with the error message and a 401 status.
  if (error || !data.user) {
    const isUnconfirmed = error?.message
      ?.toLowerCase()
      .includes("email not confirmed");

    if (isUnconfirmed) {
      return NextResponse.json(
        {
          errors: {
            email:
              "Tu correo electrónico aún no ha sido verificado. Por favor revisa tu correo o solicita reenviar la verificación.",
          },
          requiresEmailVerification: true,
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        errors: {
          password: "Credenciales incorrectas",
        },
      },
      { status: 401 },
    );
  }

  // Check if staff profile is active
  const { data: staff } = await supabase
    .from("staff")
    .select("status")
    .eq("id", data.user.id)
    .single();

  if (!staff || staff.status === "pending") {
    await supabase.auth.signOut();
    return NextResponse.json(
      {
        errors: {
          email:
            "Tu cuenta está pendiente de activación. Un administrador debe aprobar tu cuenta y asignarte un rol antes de poder ingresar.",
        },
      },
      { status: 403 },
    );
  }

  if (staff.status === "disabled") {
    await supabase.auth.signOut();
    return NextResponse.json(
      {
        errors: {
          email:
            "Tu cuenta se encuentra desactivada. Contacta con el administrador.",
        },
      },
      { status: 403 },
    );
  }

  if (staff.status !== "active") {
    await supabase.auth.signOut();
    return NextResponse.json(
      {
        errors: {
          email: "No tienes permisos para acceder. Tu cuenta no está activa.",
        },
      },
      { status: 403 },
    );
  }

  // If sign-in is successful and staff is active, return a JSON response indicating success.
  return NextResponse.json({ success: true });
}
