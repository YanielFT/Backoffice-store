import { Metadata } from "next";

import LoginForm from "./_components/LoginForm";
import SimpleFormTemplate from "@/components/shared/auth/SimpleFormTemplate";

export const metadata: Metadata = {
  title: "Login",
};

export default async function Page() {
  return (
    <SimpleFormTemplate>
      <LoginForm />
    </SimpleFormTemplate>
  );
}
