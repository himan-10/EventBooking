import { BadgeCheck, ShieldCheck, Sparkles, TicketCheck } from "lucide-react";
import Link from "next/link";
import styles from "../AuthScreen.module.scss";

const trustHighlights = [
  { icon: Sparkles, label: "Exclusive events" },
  { icon: ShieldCheck, label: "Secure ticket booking" },
  { icon: BadgeCheck, label: "Instant booking confirmation" },
];

export default function AuthHero() {
  return (
    <section className={styles.hero} aria-label="Discover events with Eventra">
      <div className={styles.heroImage} aria-hidden="true" />
      <div className={styles.heroContent}>
        <Link className={styles.brand} href="/" aria-label="Eventra home">
          <span className={styles.brandMark}>
            <TicketCheck aria-hidden="true" />
          </span>
          <span className={styles.brandName}>eventra</span>
        </Link>

        <div className={styles.heroMessage}>
          <span className={styles.eyebrow}>MAKE ROOM FOR THE MOMENT</span>
          <h1>
            Discover.
            <br />
            Book.
            <br />
            <span>Experience.</span>
          </h1>
          <p>
            Your next unforgettable experience starts here. Explore events and
            secure your tickets in seconds.
          </p>
        </div>

        <ul className={styles.trustList}>
          {trustHighlights.map(({ icon: Icon, label }) => (
            <li key={label}>
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </li>
          ))}
        </ul>

        <p className={styles.heroFootnote}>
          Find your people. Feel the moment.
        </p>
      </div>
    </section>
  );
}
