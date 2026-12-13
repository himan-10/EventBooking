import type { Metadata } from "next";
import LoginRegisterPage from "@/features/auth/pages/LoginRegisterPage";

export const metadata: Metadata = {
  title: "Sign In or Create Account | Eventra",
  description:
    "Sign in or create your Eventra account to discover and book unforgettable events.",
};

export default function AuthPage() {
  return <LoginRegisterPage />;
}
