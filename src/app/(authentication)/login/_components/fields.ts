import { InputField } from "@/types/auth-input";

interface LoginField extends InputField {
  name: "email" | "password";
}

export const loginFields: LoginField[] = [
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
    autoComplete: "current-password",
  },
];
