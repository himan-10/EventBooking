"use client";

import {
  CheckCircle2,
  CircleAlert,
  X,
} from "lucide-react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  manageEventCategories,
  type ManageEvent,
} from "../data/manageEventsData";
import { useAdminEvents } from "../state/AdminEventsProvider";
import {
  createEventFormSchema,
  type EventFormValues,
} from "../schemas/eventForm.schema";
import styles from "./AddEditEventPage.module.scss";
import { getApiErrorMessage } from "@/shared/api/apiClient";

type Props = {
  eventId?: string;
};

const blankValues: EventFormValues = {
  code: "",
  title: "",
  category: manageEventCategories[0],
  description: "",
  date: "",
  time: "",
  venue: "",
  price: "",
  seatsAvailable: "",
};

function toFormValues(event: ManageEvent): EventFormValues {
  return {
    code: event.code,
    title: event.title,
    category: event.category,
    description: event.description ?? "",
    date: event.date,
    time: event.time,
    venue: event.venue,
    price: event.price,
    seatsAvailable: event.seatsAvailable,
  };
}

function getCodePlaceholder(events: ManageEvent[]): string {
  const highestCode = events.reduce((highest, event) => {
    const codeNumber = Number(event.code.match(/\d+$/)?.[0] ?? 0);
    return Math.max(highest, codeNumber);
  }, 1047);
  return `EVT-${highestCode + 1}`;
}

export default function AddEditEventPage({ eventId }: Props) {
  const router = useRouter();
  const {
    events,
    isLoading,
    error,
    refreshEvents,
    addEvent,
    updateEvent,
  } = useAdminEvents();
  const formId = useId();
  const [toastVisible, setToastVisible] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const existingEvent = eventId
    ? events.find((event) => event.id === eventId)
    : undefined;
  const isEditing = Boolean(eventId);
  const validationSchema = useMemo(
    () => createEventFormSchema(events, existingEvent?.id),
    [events, existingEvent?.id],
  );
  const codePlaceholder = getCodePlaceholder(events);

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

  if (isLoading) {
    return (
      <section className={styles.page} role="status">
        Loading event details…
      </section>
    );
  }

  if (error) {
    return (
      <section className={styles.page}>
        <div className={styles.notFoundCard} role="alert">
          <h2>Couldn&apos;t load events</h2>
          <p>{error}</p>
          <button
            className={styles.secondaryButton}
            type="button"
            onClick={() => void refreshEvents()}
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  if (isEditing && !existingEvent) {
    return (
      <section className={styles.page}>
        <div className={styles.notFoundCard}>
          <h2>Event not found</h2>
          <p>This event is no longer available to edit.</p>
          <Link className={styles.secondaryButton} href="/admin/events">
            Back to Manage Events
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.page} aria-label="Event configuration">
      <div className={styles.formCard}>
        <header className={styles.formHeader}>
          <h2>Event Configuration</h2>
          <p>Add a new event or update existing event information.</p>
        </header>

        <Formik<EventFormValues>
          key={existingEvent?.id ?? "new"}
          enableReinitialize
          initialValues={existingEvent ? toFormValues(existingEvent) : blankValues}
          validationSchema={validationSchema}
          onSubmit={async (values, { resetForm }) => {
            setSubmissionError(null);
            const eventDate = new Date(`${values.date}T${values.time}`);
            if (Number.isNaN(eventDate.getTime())) {
              setSubmissionError("Enter a valid event date and time.");
              return;
            }

            const seatsAvailable = Number(values.seatsAvailable);
            const alreadyBooked = existingEvent
              ? Math.max(
                  0,
                  (existingEvent.totalSeats ?? existingEvent.seatsAvailable) -
                    existingEvent.seatsAvailable,
                )
              : 0;
            const payload = {
              eventCode: values.code.trim(),
              name: values.title.trim(),
              category: values.category,
              description: values.description.trim(),
              date: eventDate.toISOString(),
              venue: values.venue.trim(),
              ticketPrice: Number(values.price),
              totalSeats: seatsAvailable + alreadyBooked,
              imageUrl: existingEvent?.imageUrl ?? "",
            };

            try {
              if (existingEvent) {
                await updateEvent(existingEvent.id, payload);
              } else {
                await addEvent(payload);
                resetForm({ values: blankValues });
              }
              showSuccessToast();
            } catch (requestError) {
              setSubmissionError(getApiErrorMessage(requestError));
            }
          }}
        >
          {({ errors, isSubmitting, submitCount, touched }) => {
            const hasError = (field: keyof EventFormValues) =>
              Boolean((touched[field] || submitCount > 0) && errors[field]);

            return (
              <Form className={styles.form} noValidate>
                {submissionError && (
                  <p className={styles.formError} role="alert">
                    {submissionError}
                  </p>
                )}
                <div className={styles.formGrid}>
                  <div className={`${styles.formField} ${styles.fullWidth}`}>
                    <label htmlFor={`${formId}-event-title`}>
                      Event Name <span className={styles.required}>*</span>
                    </label>
                    <Field
                      id={`${formId}-event-title`}
                      name="title"
                      type="text"
                      autoComplete="off"
                      placeholder="Enter event name"
                      required
                      aria-invalid={hasError("title")}
                      aria-describedby={
                        hasError("title")
                          ? `${formId}-event-title-error`
                          : undefined
                      }
                      className={
                        hasError("title") ? styles.invalidInput : undefined
                      }
                    />
                    <ErrorMessage
                      id={`${formId}-event-title-error`}
                      className={styles.fieldError}
                      component="span"
                      name="title"
                    />
                  </div>

                  <div className={`${styles.formField} ${styles.fullWidth}`}>
                    <label htmlFor={`${formId}-event-description`}>
                      Description <span className={styles.required}>*</span>
                    </label>
                    <Field
                      as="textarea"
                      id={`${formId}-event-description`}
                      name="description"
                      rows={4}
                      placeholder="Describe what guests can expect"
                      required
                      aria-invalid={hasError("description")}
                      aria-describedby={
                        hasError("description")
                          ? `${formId}-event-description-error`
                          : undefined
                      }
                      className={
                        hasError("description") ? styles.invalidInput : undefined
                      }
                    />
                    <ErrorMessage
                      id={`${formId}-event-description-error`}
                      className={styles.fieldError}
                      component="span"
                      name="description"
                    />
                  </div>

                  <div className={styles.formField}>
                    <label htmlFor={`${formId}-event-code`}>
                      Event Code <span className={styles.required}>*</span>
                    </label>
                    <Field
                      id={`${formId}-event-code`}
                      className={styles.codeInput}
                      name="code"
                      type="text"
                      autoComplete="off"
                      placeholder={codePlaceholder}
                      readOnly={isEditing}
                      required
                      aria-invalid={hasError("code")}
                      aria-describedby={
                        hasError("code")
                          ? `${formId}-event-code-error`
                          : undefined
                      }
                    />
                    <ErrorMessage
                      id={`${formId}-event-code-error`}
                      className={styles.fieldError}
                      component="span"
                      name="code"
                    />
                  </div>

                  <div className={styles.formField}>
                    <label htmlFor={`${formId}-event-category`}>
                      Category <span className={styles.required}>*</span>
                    </label>
                    <Field
                      as="select"
                      id={`${formId}-event-category`}
                      name="category"
                      required
                      aria-invalid={hasError("category")}
                      aria-describedby={
                        hasError("category")
                          ? `${formId}-event-category-error`
                          : undefined
                      }
                    >
                      <option value="">Select a category</option>
                      {existingEvent?.category &&
                        !manageEventCategories.some(
                          (category) => category === existingEvent.category,
                        ) && (
                        <option value={existingEvent.category}>
                          {existingEvent.category}
                        </option>
                      )}
                      {manageEventCategories.map((category) => (
                        <option value={category} key={category}>
                          {category}
                        </option>
                      ))}
                    </Field>
                    <ErrorMessage
                      id={`${formId}-event-category-error`}
                      className={styles.fieldError}
                      component="span"
                      name="category"
                    />
                  </div>

                  <div className={styles.formField}>
                    <label htmlFor={`${formId}-event-venue`}>
                      Venue <span className={styles.required}>*</span>
                    </label>
                    <Field
                      id={`${formId}-event-venue`}
                      name="venue"
                      type="text"
                      autoComplete="off"
                      placeholder="Enter venue name"
                      required
                      aria-invalid={hasError("venue")}
                      aria-describedby={
                        hasError("venue")
                          ? `${formId}-event-venue-error`
                          : undefined
                      }
                    />
                    <ErrorMessage
                      id={`${formId}-event-venue-error`}
                      className={styles.fieldError}
                      component="span"
                      name="venue"
                    />
                  </div>

                  <div className={`${styles.formField} ${styles.dateTimeField}`}>
                    <span>
                      Event Date &amp; Time{" "}
                      <span className={styles.required} aria-hidden="true">
                        *
                      </span>
                    </span>
                    <div className={styles.dateTimeInputs}>
                      <div className={styles.dateTimePart}>
                        <label htmlFor={`${formId}-event-date`}>Date</label>
                        <Field
                          id={`${formId}-event-date`}
                          name="date"
                          type="date"
                          required
                          aria-invalid={hasError("date")}
                          aria-describedby={
                            hasError("date")
                              ? `${formId}-event-date-error`
                              : undefined
                          }
                        />
                        <ErrorMessage
                          id={`${formId}-event-date-error`}
                          className={styles.fieldError}
                          component="span"
                          name="date"
                        />
                      </div>
                      <div className={styles.dateTimePart}>
                        <label htmlFor={`${formId}-event-time`}>Time</label>
                        <Field
                          id={`${formId}-event-time`}
                          name="time"
                          type="time"
                          required
                          aria-invalid={hasError("time")}
                          aria-describedby={
                            hasError("time")
                              ? `${formId}-event-time-error`
                              : undefined
                          }
                        />
                        <ErrorMessage
                          id={`${formId}-event-time-error`}
                          className={styles.fieldError}
                          component="span"
                          name="time"
                        />
                      </div>
                    </div>
                  </div>

                  <div className={styles.formField}>
                    <label htmlFor={`${formId}-event-price`}>
                      Ticket Price (USD){" "}
                      <span className={styles.required}>*</span>
                    </label>
                    <Field
                      id={`${formId}-event-price`}
                      className={`${styles.numericInput} ${
                        hasError("price") ? styles.invalidPrice : ""
                      }`}
                      name="price"
                      type="number"
                      min="0.01"
                      step="0.01"
                      inputMode="decimal"
                      placeholder="89.00"
                      required
                      aria-invalid={hasError("price")}
                      aria-describedby={
                        hasError("price")
                          ? `${formId}-event-price-error`
                          : undefined
                      }
                    />
                    <ErrorMessage
                      name="price"
                      render={(message) => (
                        <span
                          className={styles.priceError}
                          id={`${formId}-event-price-error`}
                          role="alert"
                        >
                          <CircleAlert aria-hidden="true" />
                          {message}
                        </span>
                      )}
                    />
                  </div>

                  <div className={styles.formField}>
                    <label htmlFor={`${formId}-event-seats`}>
                      Available Seats{" "}
                      <span className={styles.required}>*</span>
                    </label>
                    <Field
                      id={`${formId}-event-seats`}
                      className={styles.numericInput}
                      name="seatsAvailable"
                      type="number"
                      min="1"
                      step="1"
                      inputMode="numeric"
                      placeholder="500"
                      required
                      aria-invalid={hasError("seatsAvailable")}
                      aria-describedby={
                        hasError("seatsAvailable")
                          ? `${formId}-event-seats-error`
                          : undefined
                      }
                    />
                    <ErrorMessage
                      id={`${formId}-event-seats-error`}
                      className={styles.fieldError}
                      component="span"
                      name="seatsAvailable"
                    />
                  </div>
                </div>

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
                    className={styles.saveButton}
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <span className={styles.spinner} aria-hidden="true" />
                        Saving Event...
                      </>
                    ) : (
                      "Save Event"
                    )}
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
            <strong>Event Saved Successfully</strong>
            <span>Your event details have been saved.</span>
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
