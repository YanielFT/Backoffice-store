import * as z from "zod";

export const loginFormSchema = z.object({
  email: z
    .string()
    .min(1, "Introduce tu correo electrónico completo")
    .email("Introduce un correo electrónico válido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});
