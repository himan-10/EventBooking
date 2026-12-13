import { CalendarX } from "lucide-react";
import EventCard from "@/features/events/components/EventCard";
import type { EventItem } from "@/features/events/types/event.types";
import type { ExploreViewMode } from "./ExplorePageHeader";
import styles from "./ExploreEventsContainer.module.scss";

type Props = {
  events: EventItem[];
  viewMode: ExploreViewMode;
  isLoading: boolean;
  onClearFilters: () => void;
};

const skeletonCards = Array.from({ length: 6 }, (_, index) => index);

export default function ExploreEventsContainer({
  events,
  viewMode,
  isLoading,
  onClearFilters,
}: Props) {
  if (isLoading) {
    return (
      <div
        className={`${styles.eventsGrid} ${viewMode === "list" ? styles.listGrid : ""}`}
        aria-label="Loading events"
        aria-busy="true"
      >
        {skeletonCards.map((item) => (
          <div className={styles.skeletonCard} key={item}>
            <div className={styles.skeletonMedia} />
            <div className={styles.skeletonContent}>
              <div className={styles.skeletonLineShort} />
              <div className={styles.skeletonTitle} />
              <div className={styles.skeletonLine} />
              <div className={styles.skeletonLine} />
              <div className={styles.skeletonBottom}>
                <div className={styles.skeletonPrice} />
                <div className={styles.skeletonButton} />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <section className={styles.emptyState} role="status">
        <CalendarX aria-hidden="true" />
        <h2>No matching events found</h2>
        <p>Try changing your search or filters to discover more events.</p>
        <button type="button" onClick={onClearFilters}>
          Clear All Filters
        </button>
      </section>
    );
  }

  return (
    <div className={`${styles.eventsGrid} ${viewMode === "list" ? styles.listGrid : ""}`}>
      {events.map((event) => (
        <EventCard key={event.id} event={event} listMode={viewMode === "list"} />
      ))}
    </div>
  );
}
