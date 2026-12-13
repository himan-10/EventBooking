"use client";

import {
  CheckCircle2,
  CirclePlus,
  LoaderCircle,
  X,
} from "lucide-react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import type { FieldProps } from "formik";
import { useRouter } from "next/navigation";
import type { ChangeEvent } from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useAdminEvents } from "../state/AdminEventsProvider";
import {
  addSeatsSchema,
  type AddSeatsFormValues,
} from "../schemas/addSeats.schema";
import styles from "./AddSeatsPage.module.scss";
import { getApiErrorMessage } from "@/shared/api/apiClient";

type Props = {
  eventId?: string;
};

const presetAmounts = [25, 50, 100] as const;

function isPositiveWholeNumber(value: number): boolean {
  return Number.isSafeInteger(value) && value > 0;
}

export default function AddSeatsPage({ eventId }: Props) {
  const router = useRouter();
  const { events, isLoading: eventsLoading, error, refreshEvents, addSeats } =
    useAdminEvents();
  const formId = useId();
  const [activePreset, setActivePreset] = useState<number | null>(50);
  const [isLoading, setIsLoading] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [eventUnavailable, setEventUnavailable] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const eventOptions = useMemo(() => events, [events]);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  function showSuccessToast() {
    setToastVisible(true);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      setToastVisible(false);
      toastTimer.current = null;
    }, 5000);
  }

  return (
    <section
      className={styles.page}
      aria-labelledby={`${formId}-add-seats-title`}
    >
      <div className={styles.card}>
        <header className={styles.cardHeader}>
          <h2 id={`${formId}-add-seats-title`}>Increase Seat Inventory</h2>
          <p>
            Select an event and add more available seats to its ticket
            inventory.
          </p>
        </header>

        {error && (
          <div className={styles.formError} role="alert">
            <span>{error}</span>
            <button type="button" onClick={() => void refreshEvents()}>
              Try again
            </button>
          </div>
        )}

        <Formik<AddSeatsFormValues>
          enableReinitialize
          initialValues={{ eventId: eventId ?? "", additionalSeats: 50 }}
          validationSchema={addSeatsSchema}
          onSubmit={async (values) => {
            const selectedEvent = events.find(
              (event) => event.id === values.eventId,
            );
            if (!selectedEvent || !isPositiveWholeNumber(values.additionalSeats)) {
              setEventUnavailable(true);
              return;
            }

            setEventUnavailable(false);
            setIsLoading(true);
            setSubmissionError(null);
            try {
              await addSeats(selectedEvent.id, values.additionalSeats);
              showSuccessToast();
            } catch (requestError) {
              setSubmissionError(getApiErrorMessage(requestError));
            } finally {
              setIsLoading(false);
            }
          }}
        >
          {({ isSubmitting, setFieldValue, values }) => {
            const selectedEvent = events.find(
              (event) => event.id === values.eventId,
            );
            const seatsToAdd = isPositiveWholeNumber(values.additionalSeats)
              ? values.additionalSeats
              : 0;

            return (
              <Form className={styles.form} noValidate>
                {submissionError && (
                  <p className={styles.formError} role="alert">
                    {submissionError}
                  </p>
                )}
                <div className={styles.eventField}>
                  <label htmlFor={`${formId}-target-event`}>Target Event</label>
                  <Field
                    as="select"
                    id={`${formId}-target-event`}
                    name="eventId"
                    onChange={(event: ChangeEvent<HTMLSelectElement>) => {
                      setEventUnavailable(false);
                      setFieldValue("eventId", event.currentTarget.value);
                    }}
                  >
                    <option value="">Select an event</option>
                    {eventOptions.map((event) => (
                      <option value={event.id} key={event.id}>
                        {event.title} ({event.code}) —{" "}
                        {event.seatsAvailable.toLocaleString()} available
                      </option>
                    ))}
                    {eventsLoading && (
                      <option value="" disabled>
                        Loading events…
                      </option>
                    )}
                    {!eventsLoading && eventOptions.length === 0 && (
                      <option value="" disabled>
                        No events available
                      </option>
                    )}
                  </Field>
                  <ErrorMessage
                    className={styles.fieldError}
                    component="span"
                    name="eventId"
                  />
                  {eventUnavailable && (
                    <span className={styles.fieldError} role="alert">
                      This event is no longer available. Select another event.
                    </span>
                  )}
                </div>

                <section
                  className={styles.previewGrid}
                  aria-label="Updated capacity preview"
                >
                  <article className={styles.previewCard}>
                    <strong className={styles.currentValue}>
                      {selectedEvent
                        ? selectedEvent.seatsAvailable.toLocaleString()
                        : "—"}
                    </strong>
                    <span>Current Available</span>
                  </article>
                  <article className={styles.previewCard}>
                    <strong className={styles.additionalValue}>
                      +{seatsToAdd.toLocaleString()}
                    </strong>
                    <span>Seats to Add</span>
                  </article>
                  <article
                    className={`${styles.previewCard} ${styles.totalCard}`}
                  >
                    <strong className={styles.totalValue}>
                      {selectedEvent
                        ? (
                            selectedEvent.seatsAvailable + seatsToAdd
                          ).toLocaleString()
                        : "—"}
                    </strong>
                    <span>New Available Total</span>
                  </article>
                </section>

                <section className={styles.quantitySection}>
                  <h3>Choose Additional Seats</h3>
                  <div className={styles.quantityControls}>
                    <div className={styles.presets} aria-label="Seat presets">
                      {presetAmounts.map((amount) => (
                        <button
                          className={`${styles.presetButton} ${
                            activePreset === amount ? styles.activePreset : ""
                          }`}
                          type="button"
                          aria-pressed={activePreset === amount}
                          key={amount}
                          onClick={() => {
                            setActivePreset(amount);
                            setFieldValue("additionalSeats", amount);
                          }}
                        >
                          +{amount}
                        </button>
                      ))}
                    </div>
                    <Field name="additionalSeats">
                      {({
                        field,
                        form,
                      }: FieldProps<number, AddSeatsFormValues>) => (
                        <input
                          {...field}
                          className={styles.customInput}
                          type="number"
                          min="1"
                          step="1"
                          inputMode="numeric"
                          placeholder="Custom"
                          aria-label="Custom number of additional seats"
                          value={field.value}
                          onChange={(event) => {
                            setActivePreset(null);
                            const value = event.currentTarget.value;
                            form.setFieldValue(
                              field.name,
                              value === "" ? "" : Number(value),
                            );
                          }}
                        />
                      )}
                    </Field>
                  </div>
                  <ErrorMessage
                    className={styles.fieldError}
                    component="span"
                    name="additionalSeats"
                  />
                </section>

                <footer className={styles.formFooter}>
                  <button
                    className={styles.cancelButton}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => router.push("/admin/events")}
                  >
                    Cancel
                  </button>
                  <button
                    className={styles.submitButton}
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isLoading ? (
                      <LoaderCircle
                        className={styles.loadingIcon}
                        aria-hidden="true"
                      />
                    ) : (
                      <CirclePlus aria-hidden="true" />
                    )}
                    {isLoading
                      ? "Updating inventory..."
                      : "Increase Available Seats"}
                  </button>
                </footer>
              </Form>
            );
          }}
        </Formik>
      </div>

      {toastVisible && (
        <div className={styles.successToast} role="status" aria-live="polite">
          <span className={styles.toastIcon}>
            <CheckCircle2 aria-hidden="true" />
          </span>
          <span className={styles.toastText}>
            <strong>Inventory Updated</strong>
            <span>Available seats have been increased successfully.</span>
          </span>
          <button
            className={styles.dismissToast}
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToastVisible(false)}
          >
            <X aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
