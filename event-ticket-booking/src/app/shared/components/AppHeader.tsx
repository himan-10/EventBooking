"use client";

import { LayoutDashboard, Menu, Ticket, UserRound, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { getApiErrorMessage } from "@/shared/api/apiClient";
import { useAuth } from "@/shared/auth/AuthProvider";
import styles from "./AppHeader.module.scss";

const navigationLinks = [
  { label: "Home", href: "/", key: "home" },
  { label: "Explore Events", href: "/events", key: "explore" },
  { label: "My Bookings", href: "/bookings", key: "bookings" },
  { label: "Dashboard", href: "/dashboard", key: "dashboard" },
];

type AppHeaderProps = {
  active?: "home" | "explore" | "bookings" | "dashboard";
};

export default function AppHeader({ active = "home" }: AppHeaderProps) {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const visibleNavigationLinks = user
    ? navigationLinks
    : navigationLinks.filter((item) => item.key !== "dashboard");
  const userName = user?.name;

  function closeMenu() {
    setMenuOpen(false);
  }

  async function handleSignOut() {
    try {
      await signOut();
      closeMenu();
      router.push("/");
    } catch (error) {
      setSignOutError(getApiErrorMessage(error, "Could not sign out."));
    }
  }

  return (
    <header className={styles.header}>
      <div className={`${styles.headerInner} mx-auto flex items-center`}>
        <Link className={styles.brand} href="/" aria-label="Eventra home">
          <span className={styles.brandIcon}>
            <Ticket aria-hidden="true" />
          </span>
          <span>eventra</span>
        </Link>

        <nav className={styles.desktopNav} aria-label="Main navigation">
          {visibleNavigationLinks.map((item) => (
            <Link
              key={item.label}
              className={item.key === active ? styles.activeLink : styles.navLink}
              href={item.href}
              aria-current={item.key === active ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          {user?.role === "admin" && (
            <Link className={styles.adminButton} href="/admin">
              <LayoutDashboard aria-hidden="true" />
              Admin Console
            </Link>
          )}
          {userName ? (
            <>
              <span className={styles.userPill} aria-label={`Signed in as ${userName}`}>
                <span className={styles.userAvatar} aria-hidden="true">
                  {userName
                    .split(/\s+/)
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
                {userName}
              </span>
              <button
                className={styles.signOutButton}
                type="button"
                onClick={() => void handleSignOut()}
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link className={styles.signInButton} href="/auth">
              <UserRound aria-hidden="true" />
              Sign In
            </Link>
          )}
        </div>

        <button
          className={styles.menuButton}
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>

      <nav
        id="mobile-navigation"
        className={`${styles.mobileNav} ${menuOpen ? styles.mobileNavOpen : ""}`}
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
      >
        {visibleNavigationLinks.map((item) => (
          <Link
            key={item.label}
            className={item.key === active ? styles.activeLink : styles.navLink}
            href={item.href}
            aria-current={item.key === active ? "page" : undefined}
            tabIndex={menuOpen ? 0 : -1}
            onClick={closeMenu}
          >
            {item.label}
          </Link>
        ))}
        {user?.role === "admin" && (
          <Link
            className={styles.mobileAction}
            href="/admin"
            tabIndex={menuOpen ? 0 : -1}
            onClick={closeMenu}
          >
            <LayoutDashboard aria-hidden="true" />
            Admin Console
          </Link>
        )}
        {userName ? (
          <span className={styles.mobileUser}>
            <span className={styles.userAvatar} aria-hidden="true">
              {userName
                .split(/\s+/)
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </span>
            {userName}
          </span>
        ) : (
          <Link
            className={styles.mobileSignIn}
            href="/auth"
            tabIndex={menuOpen ? 0 : -1}
            onClick={closeMenu}
          >
            <UserRound aria-hidden="true" />
            Sign In
          </Link>
        )}
        {user && (
          <button
            className={styles.mobileSignOut}
            type="button"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => void handleSignOut()}
          >
            Sign Out
          </button>
        )}
      </nav>
      {signOutError && (
        <p className={styles.authError} role="alert">
          {signOutError}
        </p>
      )}
    </header>
  );
}
