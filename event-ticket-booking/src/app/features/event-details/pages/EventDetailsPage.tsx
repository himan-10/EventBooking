"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import AppFooter from "@/shared/components/AppFooter";
import AppHeader from "@/shared/components/AppHeader";
import type { EventItem } from "@/features/events/types/event.types";
import EventDetailsLoading from "../components/EventDetailsLoading";
import { listEvents } from "@/shared/api/eventsApi";
import { getApiErrorMessage } from "@/shared/api/apiClient";
import { toEventItem } from "@/features/events/utils/eventMappers";
import BookingCard from "../components/BookingCard";
import BookingSuccessToast from "../components/BookingSuccessToast";
import EventOverview from "../components/EventOverview";
import styles from "./EventDetailsPage.module.scss";

type Props = { eventId: string };

export default function EventDetailsPage({ eventId }: Props) {
  const [event, setEvent] = useState<EventItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadedEventId, setLoadedEventId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [reference, setReference] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void listEvents(controller.signal)
      .then((events) => {
        const foundEvent = events.find((item) => item._id === eventId);
        setEvent(foundEvent ? toEventItem(foundEvent) : null);
        setLoadedEventId(eventId);
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setError(getApiErrorMessage(requestError, "Could not load event details."));
          setLoadedEventId(eventId);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [eventId, refreshVersion]);

  useEffect(() => {
    if (!reference) return;
    const timeout = window.setTimeout(() => setReference(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [reference]);

  if (isLoading || loadedEventId !== eventId) return <EventDetailsLoading />;

  if (error || !event) {
    return (
      <main className={`${styles.page} min-h-screen bg-eventra-background text-eventra-text`}>
        <AppHeader active="explore" />
        <div className={styles.container}>
          <section className={styles.loadError} role={error ? "alert" : "status"}>
            <h1>{error ? "Event details couldn’t load" : "Event not found"}</h1>
            <p>{error ?? "This event is no longer available for booking."}</p>
            {error && (
              <button
                type="button"
                onClick={() => {
                  setIsLoading(true);
                  setError(null);
                  setRefreshVersion((version) => version + 1);
                }}
              >
                Try again
              </button>
            )}
            <Link href="/events">Back to events</Link>
          </section>
        </div>
        <AppFooter />
      </main>
    );
  }

  return (
    <main className={`${styles.page} min-h-screen bg-eventra-background text-eventra-text`}>
      <AppHeader active="explore" />
      <div className={styles.container}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/events">
            <ArrowLeft aria-hidden="true" />
            Back to Explore Events
          </Link>
          <span>/</span>
          <span>{event.code}</span>
        </nav>
        <div className={styles.layout}>
          <EventOverview event={event} />
          <BookingCard event={event} onConfirmed={setReference} />
        </div>
      </div>
      <AppFooter />
      {reference && (
        <BookingSuccessToast reference={reference} onClose={() => setReference(null)} />
      )}
    </main>
  );
}
