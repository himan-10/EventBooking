"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import styles from "./RequireAuth.module.scss";

type Props = {
  children: ReactNode;
  roles?: Array<"user" | "admin">;
};

export default function RequireAuth({ children, roles }: Props) {
  return (
    <Suspense
      fallback={
        <div className={styles.loading} role="status" aria-live="polite">
          Checking your account…
        </div>
      }
    >
      <RequireAuthContent roles={roles}>{children}</RequireAuthContent>
    </Suspense>
  );
}

function RequireAuthContent({ children, roles }: Props) {
  const { user, status, error, refreshUser } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/auth");
      return;
    }
    if (status === "authenticated" && user && roles && !roles.includes(user.role)) {
      router.replace("/");
    }
  }, [roles, router, status, user]);

  if (status === "error") {
    return (
      <section className={styles.state} role="alert">
        <h1>Couldn&apos;t verify your session</h1>
        <p>{error}</p>
        <button type="button" onClick={() => void refreshUser()}>
          Try again
        </button>
      </section>
    );
  }

  if (
    status === "loading" ||
    status === "unauthenticated" ||
    !user ||
    (roles && !roles.includes(user.role))
  ) {
    return (
      <div className={styles.loading} role="status" aria-live="polite">
        Checking your account…
      </div>
    );
  }

  return children;
}
