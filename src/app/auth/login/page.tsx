import { Metadata } from "next";

import Cursor from "@/src/components/cursor";
import LoginForm from "@/src/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "LOGIN",
};

export default function Page() {
  return (
    <main className="grid h-screen place-items-center">
      <LoginForm />
      <Cursor />
    </main>
  );
}
