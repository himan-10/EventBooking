import { ArrowUpRight, Ticket } from "lucide-react";
import Link from "next/link";
import styles from "./AppFooter.module.scss";

const footerLinks = [
  { label: "Explore Events", href: "/events" },
  { label: "My Bookings", href: "/bookings" },
  { label: "Help & Support", href: "/support" },
  { label: "Contact", href: "/contact" },
];

export default function AppFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`${styles.footerContainer} mx-auto`}>
        <div className={styles.footerMain}>
          <div className={styles.brandBlock}>
            <Link className={styles.brand} href="/" aria-label="Eventra home">
              <span className={styles.brandIcon}>
                <Ticket aria-hidden="true" />
              </span>
              <span>eventra</span>
            </Link>
            <p>
              Discover unforgettable experiences and book your next event with
              confidence.
            </p>
          </div>

          <nav className={styles.footerNav} aria-label="Footer navigation">
            <h2>Quick links</h2>
            {footerLinks.map((link) => (
              <Link key={link.label} href={link.href}>
                {link.label}
                <ArrowUpRight aria-hidden="true" />
              </Link>
            ))}
          </nav>
        </div>

        <div className={styles.copyright}>
          © 2026 Eventra. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
