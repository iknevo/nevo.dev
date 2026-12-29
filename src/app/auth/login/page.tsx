import { Metadata } from "next";
import { Suspense } from "react";

import Cursor from "@/src/components/cursor";
import LoginForm from "@/src/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "LOGIN",
};

export default function Page() {
  return (
    <main className="grid h-screen place-items-center">
      <Suspense>
        <LoginForm />
      </Suspense>
      <Cursor />
    </main>
  );
}
