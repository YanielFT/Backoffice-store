import { InputField } from "@/types/auth-input";

interface SignupField extends InputField {
  name: "name" | "email" | "password" | "confirmPassword";
}

export const signupFields: SignupField[] = [
  {
    name: "name",
    label: "Nombre",
    placeholder: "Admin",
    inputType: "text",
    autoComplete: "name",
  },
  {
    name: "email",
    label: "Correo electrónico",
    placeholder: "john@doe.com",
    inputType: "email",
    autoComplete: "email",
  },
  {
    name: "password",
    label: "Contraseña",
    placeholder: "**********",
    inputType: "password",
    autoComplete: "new-password",
  },
  {
    name: "confirmPassword",
    label: "Confirmar contraseña",
    placeholder: "**********",
    inputType: "password",
    autoComplete: "new-password",
  },
];
