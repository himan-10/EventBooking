import { CalendarDays, MapPin } from "lucide-react";
import type { EventItem } from "@/features/events/types/event.types";
import styles from "./EventOverview.module.scss";

type Props = { event: EventItem };

export default function EventOverview({ event }: Props) {
  const seats = event.seatsLeft ?? 0;

  return (
    <section className={styles.overview} aria-labelledby="event-title">
      <div
        className={styles.banner}
        role="img"
        aria-label={event.imageAlt}
        style={{
          backgroundImage: `linear-gradient(180deg, rgb(10 14 24 / 8%), rgb(10 14 24 / 88%)), url("${event.imageUrl}")`,
        }}
      >
        <span className={styles.categoryBadge}>{event.category}</span>
      </div>

      <div className={styles.eventInfo}>
        <div className={styles.metaRow}>
          <span className={styles.eventCode}>{event.code}</span>
          {event.availability !== "past" && (
            <span className={styles.availability}>
              {event.availability === "sold-out" ? "Sold Out" : `${seats} Seats Available`}
            </span>
          )}
        </div>
        <h1 id="event-title">{event.title}</h1>
        <p className={styles.description}>
          {event.description ??
            "Join an unforgettable live experience with premium production, great energy, and memorable moments."}
        </p>

        <div className={styles.attributes}>
          <article className={styles.attributeCard}>
            <span className={styles.attributeIcon}>
              <CalendarDays aria-hidden="true" />
            </span>
            <div>
              <span className={styles.attributeLabel}>Date &amp; Time</span>
              <strong>{event.dateLabel ?? event.date}</strong>
              <small>{event.timeLabel ?? "8:00 PM"}</small>
            </div>
          </article>
          <article className={styles.attributeCard}>
            <span className={styles.attributeIcon}>
              <MapPin aria-hidden="true" />
            </span>
            <div>
              <span className={styles.attributeLabel}>Venue</span>
              <strong>{event.venueName ?? event.venue}</strong>
              <small>{event.location ?? "Hyderabad, India"}</small>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
