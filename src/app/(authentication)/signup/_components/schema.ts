import * as z from "zod";

export const signupFormSchema = z
  .object({
    name: z.string().min(1, "Introduce tu nombre"),
    email: z
      .string()
      .min(1, "Introduce tu correo electrónico")
      .email("Introduce un correo electrónico válido"),
    password: z
      .string()
      .min(6, "La contraseña debe tener al menos 6 caracteres"),
    confirmPassword: z
      .string()
      .min(1, "Confirma tu contraseña"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden",
  });