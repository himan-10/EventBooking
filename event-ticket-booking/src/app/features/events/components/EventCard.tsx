import { Calendar, MapPin } from "lucide-react";
import Link from "next/link";
import type { EventItem } from "../types/event.types";
import styles from "./EventCard.module.scss";

type EventCardProps = {
  event: EventItem;
  listMode?: boolean;
};

export default function EventCard({ event, listMode = false }: EventCardProps) {
  const isBookable =
    event.availability === "available" || event.availability === "low-stock";
  const statusLabel =
    event.availability === "low-stock"
      ? `Low Stock – ${event.seatsLeft ?? 0} seats left`
      : event.availability === "sold-out"
        ? "Sold Out"
        : event.availability === "past"
          ? "Past Event"
          : "Available";
  const statusClass =
    event.availability === "low-stock"
      ? styles.lowStock
      : event.availability === "sold-out"
        ? styles.soldOut
        : event.availability === "past"
          ? styles.past
          : styles.available;

  return (
    <article className={`${styles.eventCard} ${listMode ? styles.listCard : ""}`}>
      <div className={`${styles.imageFrame} ${event.availability === "past" ? styles.pastImage : ""}`}>
        <div
          className={styles.image}
          role="img"
          aria-label={event.imageAlt}
          style={{ backgroundImage: `url("${event.imageUrl}")` }}
        />
        <span className={styles.categoryPill}>{event.category}</span>
      </div>

      <div className={styles.cardContent}>
        <div className={styles.eventMetaRow}>
          <span className={styles.eventCode}>{event.code}</span>
          <span className={`${styles.availability} ${statusClass}`}>
            <span className={styles.statusDot} aria-hidden="true" />
            {statusLabel}
          </span>
        </div>

        <h3 className={styles.eventTitle}>{event.title}</h3>

        <div className={styles.details}>
          <p>
            <Calendar aria-hidden="true" />
            <span>{event.date}</span>
          </p>
          <p>
            <MapPin aria-hidden="true" />
            <span>{event.venue}</span>
          </p>
        </div>

        <div className={styles.cardBottom}>
          <div className={styles.priceBlock}>
            <span>Starting from</span>
            <strong className={isBookable ? "" : styles.priceSoldOut}>
              ${event.price}
            </strong>
          </div>
          {isBookable ? (
            <Link
              className={styles.bookButton}
              href={`/events/${encodeURIComponent(event.id)}`}
              aria-label={`Book ${event.title}`}
            >
              Book Tickets
            </Link>
          ) : (
            <button
              className={styles.disabledButton}
              type="button"
              disabled
              aria-label={`${event.title} is ${event.availability === "past" ? "ended" : "sold out"}`}
            >
              {event.availability === "past" ? "Event Ended" : "Sold Out"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
