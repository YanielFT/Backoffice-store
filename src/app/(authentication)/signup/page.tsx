import { Metadata } from "next";

import SignupForm from "./_components/SignupForm";
import SimpleFormTemplate from "@/components/shared/auth/SimpleFormTemplate";

export const metadata: Metadata = {
  title: "Sign up",
};

export default function Page() {
  return (
    <SimpleFormTemplate className="w-full h-full">
      <SignupForm />
    </SimpleFormTemplate>
  );
}
