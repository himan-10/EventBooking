"use client";

import { ArrowLeft, ShieldCheck, TicketCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthHero from "../components/AuthHero";
import AuthNotice from "../components/AuthNotice";
import AuthTabs from "../components/AuthTabs";
import RegisterForm from "../components/RegisterForm";
import SignInForm from "../components/SignInForm";
import type {
  AuthMode,
  FormNotice,
  ProviderName,
  RegisterFormValues,
  SignInFormValues,
} from "../types/auth.types";
import styles from "../AuthScreen.module.scss";
import { useAuth } from "@/shared/auth/AuthProvider";
import { getApiErrorMessage } from "@/shared/api/apiClient";

export default function LoginRegisterPage() {
  const router = useRouter();
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [notice, setNotice] = useState<FormNotice | null>(null);

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setNotice(null);
  }

  async function submitSignIn(values: SignInFormValues) {
    setNotice(null);
    try {
      const user = await signIn(values);
      setNotice({ kind: "success", message: "You are signed in." });
      router.replace(user.role === "admin" ? "/admin" : "/dashboard");
    } catch (error) {
      setNotice({ kind: "error", message: getApiErrorMessage(error) });
    }
  }

  async function submitRegistration(values: RegisterFormValues) {
    setNotice(null);
    try {
      await signUp(values);
      setNotice({ kind: "success", message: "Your account is ready." });
      router.replace("/dashboard");
    } catch (error) {
      setNotice({ kind: "error", message: getApiErrorMessage(error) });
    }
  }

  function showUnavailableProvider(provider: ProviderName) {
    setNotice({
      kind: "warning",
      message: `${provider} authentication is not configured yet.`,
    });
  }

  function showForgotPasswordNotice() {
    setNotice({
      kind: "warning",
      message: "Password reset is not configured yet.",
    });
  }

  return (
    <main className={styles.authScreen}>
      <AuthHero />

      <section className={styles.authPanel} aria-label="Account access">
        <header className={styles.topBar}>
          <Link className={styles.mobileBrand} href="/" aria-label="Eventra home">
            <span className={styles.brandMark}>
              <TicketCheck aria-hidden="true" />
            </span>
            <span className={styles.brandName}>eventra</span>
          </Link>
          <Link className={styles.backLink} href="/">
            <ArrowLeft aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </header>

        <div className={styles.authContent}>
          <div className={styles.authCard}>
            <AuthTabs mode={mode} onModeChange={changeMode} />

            <div
              id="auth-form-panel"
              className={styles.formPanel}
              role="tabpanel"
              aria-labelledby={mode === "sign-up" ? "sign-up-tab" : "sign-in-tab"}
              tabIndex={0}
            >
              <div className={styles.formHeading}>
                <h2>
                  {mode === "sign-up" ? "Create your account" : "Welcome back"}
                </h2>
                <p>
                  {mode === "sign-up"
                    ? "Join Eventra and never miss an experience."
                    : "Sign in to continue your Eventra experience."}
                </p>
              </div>

              {notice && <AuthNotice notice={notice} />}

              {mode === "sign-up" ? (
                <RegisterForm
                  onSubmit={submitRegistration}
                  onProviderClick={showUnavailableProvider}
                  onFormChange={() => setNotice(null)}
                />
              ) : (
                <SignInForm
                  onSubmit={submitSignIn}
                  onProviderClick={showUnavailableProvider}
                  onFormChange={() => setNotice(null)}
                  onForgotPassword={showForgotPasswordNotice}
                />
              )}
            </div>
          </div>

          <p className={styles.securityNote}>
            <ShieldCheck aria-hidden="true" />
            <span>
              Your information is protected with secure authentication.
            </span>
          </p>
        </div>
      </section>
    </main>
  );
}
