"use client";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  LayoutDashboard,
  Menu,
  Pencil,
  Plus,
  Ticket,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useAuth } from "@/shared/auth/AuthProvider";
import styles from "./AdminLayout.module.scss";

type Props = {
  children: ReactNode;
};

const navigation = [
  {
    label: "Dashboard",
    href: "/admin",
    key: "dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Manage Events",
    href: "/admin/events",
    key: "events",
    icon: CalendarDays,
  },
  {
    label: "Add / Edit Event",
    href: "/admin/events/new",
    key: "eventForm",
    icon: Pencil,
  },
  {
    label: "Add Seats",
    href: "/admin/events/seats",
    key: "seats",
    icon: Ticket,
  },
] as const;

export default function AdminLayout({ children }: Props) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const profileName = user?.name ?? "Administrator";
  const profileInitials = profileName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const isEventForm =
    pathname.endsWith("/new") || pathname.endsWith("/edit");
  const pageTitle =
    pathname.endsWith("/edit")
      ? "Edit Event"
      : pathname.endsWith("/new")
        ? "Add Event"
        : pathname === "/admin/events"
      ? "Manage Events"
      : pathname.endsWith("/seats")
        ? "Add Seats"
        : "Admin Dashboard";
  const activeKey =
    pathname === "/admin"
      ? "dashboard"
      : pathname.endsWith("/seats")
        ? "seats"
        : pathname.endsWith("/new") || pathname.endsWith("/edit")
          ? "eventForm"
          : "events";

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className={styles.shell}>
      {menuOpen && (
        <button
          className={styles.backdrop}
          type="button"
          aria-label="Close admin navigation"
          onClick={closeMenu}
        />
      )}
      <aside
        id="admin-sidebar"
        className={`${styles.sidebar} ${menuOpen ? styles.sidebarOpen : ""}`}
      >
        <div className={styles.sidebarTop}>
          <div className={styles.brandRow}>
            <Link className={styles.brand} href="/admin" onClick={closeMenu}>
              <span className={styles.brandIcon}>
                <Ticket aria-hidden="true" />
              </span>
              <span className={styles.brandText}>
                <strong>eventra</strong>
                <span>Admin Console</span>
              </span>
            </Link>
            <button
              className={styles.sidebarClose}
              type="button"
              aria-label="Close admin navigation"
              onClick={closeMenu}
            >
              <X aria-hidden="true" />
            </button>
          </div>

          <nav className={styles.navigation} aria-label="Admin navigation">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = item.key === activeKey;
              return (
                <Link
                  className={`${styles.navLink} ${
                    isActive ? styles.activeLink : ""
                  }`}
                  href={item.href}
                  key={item.key}
                  aria-current={isActive ? "page" : undefined}
                  onClick={closeMenu}
                >
                  <Icon aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className={styles.sidebarBottom}>
          <Link className={styles.switchLink} href="/">
            <ArrowRight aria-hidden="true" />
            Switch to User App
          </Link>
          <div className={styles.profile}>
            <span className={styles.avatar} aria-hidden="true">
              {profileInitials}
            </span>
            <span className={styles.profileText}>
              <strong>{profileName}</strong>
              <span>{user?.email ?? "Administrator"}</span>
            </span>
          </div>
        </div>
      </aside>

      <div className={styles.workspace}>
        <header className={styles.header}>
          <div className={styles.headerInner}>
            <button
              className={styles.menuButton}
              type="button"
              aria-label={menuOpen ? "Close admin navigation" : "Open admin navigation"}
              aria-expanded={menuOpen}
              aria-controls="admin-sidebar"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
            <div className={styles.headerTitleGroup}>
              {isEventForm && (
                <Link
                  className={styles.backButton}
                  href="/admin/events"
                  aria-label="Back to Manage Events"
                >
                  <ArrowLeft aria-hidden="true" />
                </Link>
              )}
              <h1>{pageTitle}</h1>
              {isEventForm && (
                <span className={styles.validationPill}>
                  Formik + Yup Validation
                </span>
              )}
            </div>
            {!isEventForm && (
              <div className={styles.headerActions}>
                <Link
                  className={styles.secondaryButton}
                  href="/admin/events/seats"
                >
                  <Ticket aria-hidden="true" />
                  <span>Add Seats</span>
                </Link>
                <Link className={styles.primaryButton} href="/admin/events/new">
                  <Plus aria-hidden="true" />
                  <span>New Event</span>
                </Link>
              </div>
            )}
          </div>
        </header>
        <main className={styles.main}>{children}</main>
      </div>
    </div>
  );
}
