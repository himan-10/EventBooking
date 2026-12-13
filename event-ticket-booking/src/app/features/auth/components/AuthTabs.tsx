"use client";

import { type KeyboardEvent, useRef } from "react";
import type { AuthMode } from "../types/auth.types";
import styles from "../AuthScreen.module.scss";

type AuthTabsProps = {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
};

export default function AuthTabs({ mode, onModeChange }: AuthTabsProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      nextIndex = index === 0 ? 1 : 0;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      onModeChange(nextIndex === 0 ? "sign-in" : "sign-up");
      tabRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <div className={styles.tabList} role="tablist" aria-label="Account">
      <button
        ref={(element) => {
          tabRefs.current[0] = element;
        }}
        id="sign-in-tab"
        className={`${styles.tab} ${mode === "sign-in" ? styles.activeTab : ""}`}
        type="button"
        role="tab"
        aria-selected={mode === "sign-in"}
        aria-controls="auth-form-panel"
        tabIndex={mode === "sign-in" ? 0 : -1}
        onClick={() => onModeChange("sign-in")}
        onKeyDown={(event) => handleKeyDown(event, 0)}
      >
        Sign In
      </button>
      <button
        ref={(element) => {
          tabRefs.current[1] = element;
        }}
        id="sign-up-tab"
        className={`${styles.tab} ${mode === "sign-up" ? styles.activeTab : ""}`}
        type="button"
        role="tab"
        aria-selected={mode === "sign-up"}
        aria-controls="auth-form-panel"
        tabIndex={mode === "sign-up" ? 0 : -1}
        onClick={() => onModeChange("sign-up")}
        onKeyDown={(event) => handleKeyDown(event, 1)}
      >
        Create Account
      </button>
    </div>
  );
}
