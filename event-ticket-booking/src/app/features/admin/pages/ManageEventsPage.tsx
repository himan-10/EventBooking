"use client";

import {
  ArrowDown,
  ArrowUp,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  formatManageEventDate,
  manageEventCategories,
  type ManageEvent,
  type ManageEventCategory,
} from "../data/manageEventsData";
import { useAdminEvents } from "../state/AdminEventsProvider";
import styles from "./ManageEventsPage.module.scss";
import { getApiErrorMessage } from "@/shared/api/apiClient";

const pageSize = 6;
const allCategories = "All Categories";
type CategoryFilter = typeof allCategories | ManageEventCategory;
type SortDirection = "ascending" | "descending";

function getSeatStatus(seats: number) {
  if (seats === 0) {
    return { label: "Sold Out", className: styles.soldOut };
  }
  if (seats <= 20) {
    return { label: `${seats} Left`, className: styles.lowStock };
  }
  return { label: `${seats} Available`, className: styles.available };
}

function getCategoryFilter(value: string): CategoryFilter {
  if (value === allCategories) return allCategories;
  return manageEventCategories.find((item) => item === value) ?? allCategories;
}

export default function ManageEventsPage() {
  const {
    events,
    isLoading,
    error,
    refreshEvents,
    deleteEvent,
  } = useAdminEvents();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryFilter>(allCategories);
  const [sortDirection, setSortDirection] =
    useState<SortDirection>("ascending");
  const [pageIndex, setPageIndex] = useState(0);
  const [eventToDelete, setEventToDelete] = useState<ManageEvent | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  const filteredEvents = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    return events
      .filter((event) => {
        const matchesSearch =
          !normalizedSearch ||
          event.title.toLocaleLowerCase().includes(normalizedSearch) ||
          event.code.toLocaleLowerCase().includes(normalizedSearch);
        const matchesCategory =
          category === allCategories || event.category === category;
        return matchesSearch && matchesCategory;
      })
      .sort((left, right) => {
        const order = left.title.localeCompare(right.title);
        return sortDirection === "ascending" ? order : -order;
      });
  }, [category, events, search, sortDirection]);

  const pageCount = Math.max(1, Math.ceil(filteredEvents.length / pageSize));
  const currentPageIndex = Math.min(pageIndex, pageCount - 1);
  const pageEvents = filteredEvents.slice(
    currentPageIndex * pageSize,
    (currentPageIndex + 1) * pageSize,
  );
  const firstItem = filteredEvents.length
    ? currentPageIndex * pageSize + 1
    : 0;
  const lastItem = Math.min(
    (currentPageIndex + 1) * pageSize,
    filteredEvents.length,
  );

  useEffect(() => {
    if (!eventToDelete) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setEventToDelete(null);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [eventToDelete]);

  async function confirmDelete() {
    if (!eventToDelete) return;

    setDeleteError(null);
    setIsDeleting(true);
    try {
      await deleteEvent(eventToDelete.id);
      const remainingCount = filteredEvents.filter(
        (event) => event.id !== eventToDelete.id,
      ).length;
      const finalPageIndex = Math.max(
        0,
        Math.ceil(remainingCount / pageSize) - 1,
      );
      setPageIndex((current) => Math.min(current, finalPageIndex));
      setEventToDelete(null);
    } catch (requestError) {
      setDeleteError(getApiErrorMessage(requestError));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <section className={styles.page} aria-labelledby="manage-events-title">
      <div className={styles.pageHeading}>
        <div>
          <p className={styles.eyebrow}>EVENT MANAGEMENT</p>
          <h2 id="manage-events-title">Manage Events</h2>
          <p className={styles.subtitle}>
            Review, update, and manage your upcoming events.
          </p>
        </div>
        <Link className={styles.newEventButton} href="/admin/events/new">
          <Plus aria-hidden="true" />
          New Event
        </Link>
      </div>

      <section className={styles.tableCard} aria-label="Events">
        <div className={styles.toolbar}>
          <div className={styles.filters}>
            <label className={styles.searchBox}>
              <Search aria-hidden="true" />
              <span className={styles.visuallyHidden}>Search events</span>
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.currentTarget.value);
                  setPageIndex(0);
                }}
                placeholder="Search events by name or code..."
              />
              {search && (
                <button
                  className={styles.clearSearch}
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearch("");
                    setPageIndex(0);
                  }}
                >
                  <X aria-hidden="true" />
                </button>
              )}
            </label>
            <label className={styles.categorySelect}>
              <span className={styles.visuallyHidden}>Filter by category</span>
              <select
                value={category}
                onChange={(event) => {
                  setCategory(getCategoryFilter(event.currentTarget.value));
                  setPageIndex(0);
                }}
              >
                <option value={allCategories}>{allCategories}</option>
                {manageEventCategories.map((item) => (
                  <option value={item} key={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <span className={styles.recordCount}>
            {filteredEvents.length}{" "}
            {filteredEvents.length === 1 ? "record" : "records"}
          </span>
        </div>

        <div className={styles.tableScroller}>
          <table className={styles.eventsTable}>
            <thead>
              <tr>
                <th scope="col">Code</th>
                <th
                  scope="col"
                  aria-sort={
                    sortDirection === "ascending" ? "ascending" : "descending"
                  }
                >
                  <button
                    className={styles.sortButton}
                    type="button"
                    onClick={() =>
                      setSortDirection((direction) =>
                        direction === "ascending"
                          ? "descending"
                          : "ascending",
                      )
                    }
                  >
                    Event Name
                    {sortDirection === "ascending" ? (
                      <ArrowUp aria-label="Sorted ascending" />
                    ) : (
                      <ArrowDown aria-label="Sorted descending" />
                    )}
                  </button>
                </th>
                <th scope="col">Category</th>
                <th scope="col">Date</th>
                <th scope="col">Price</th>
                <th scope="col">Seats</th>
                <th scope="col" className={styles.actionsHeader}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td className={styles.emptyState} colSpan={7}>
                    Loading events…
                  </td>
                </tr>
              )}
              {!isLoading && error && (
                <tr>
                  <td className={styles.emptyState} colSpan={7}>
                    <span>{error}</span>
                    <button
                      type="button"
                      onClick={() => void refreshEvents()}
                    >
                      Try again
                    </button>
                  </td>
                </tr>
              )}
              {!isLoading && !error && pageEvents.map((event) => {
                const seatStatus = getSeatStatus(event.seatsAvailable);
                return (
                  <tr key={event.id}>
                    <td>
                      <span className={styles.eventCode}>{event.code}</span>
                    </td>
                    <td>
                      <div className={styles.eventNameCell}>
                        <span className={styles.eventName}>{event.title}</span>
                        {event.venue && (
                          <span className={styles.eventVenue}>
                            {event.venue}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={styles.categoryBadge}>
                        {event.category}
                      </span>
                    </td>
                    <td className={styles.dateCell}>
                      {formatManageEventDate(event.date)}
                    </td>
                    <td className={styles.numericCell}>
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "USD",
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2,
                      }).format(event.price)}
                    </td>
                    <td>
                      <span className={`${styles.seatStatus} ${seatStatus.className}`}>
                        {seatStatus.label}
                      </span>
                    </td>
                    <td>
                      <div className={styles.rowActions}>
                        <Link
                          className={styles.seatsButton}
                          href={`/admin/events/${event.id}/seats`}
                          aria-label={`Add seats to ${event.title}`}
                        >
                          <Plus aria-hidden="true" />
                          Seats
                        </Link>
                        <Link
                          className={styles.iconButton}
                          href={`/admin/events/${event.id}/edit`}
                          aria-label={`Edit ${event.title}`}
                          title="Edit event"
                        >
                          <Pencil aria-hidden="true" />
                        </Link>
                        <button
                          className={`${styles.iconButton} ${styles.deleteIconButton}`}
                          type="button"
                          aria-label={`Delete ${event.title}`}
                          title="Delete event"
                          onClick={() => {
                            setDeleteError(null);
                            setEventToDelete(event);
                          }}
                        >
                          <Trash2 aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!isLoading && !error && pageEvents.length === 0 && (
                <tr>
                  <td className={styles.emptyState} colSpan={7}>
                    <Search aria-hidden="true" />
                    <strong>No events found</strong>
                    <span>Try a different search or category.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.pagination}>
          <span className={styles.pageSummary}>
            Showing {firstItem}–{lastItem} of {filteredEvents.length} events
          </span>
          <div className={styles.paginationControls}>
            <button
              className={styles.paginationButton}
              type="button"
              disabled={currentPageIndex === 0}
              onClick={() => setPageIndex((current) => Math.max(0, current - 1))}
            >
              Previous
            </button>
            <span className={styles.pageNumber}>
              {currentPageIndex + 1} / {pageCount}
            </span>
            <button
              className={styles.paginationButton}
              type="button"
              disabled={currentPageIndex >= pageCount - 1}
              onClick={() =>
                setPageIndex((current) => Math.min(pageCount - 1, current + 1))
              }
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {eventToDelete && (
        <div
          className={styles.modalBackdrop}
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setEventToDelete(null);
          }}
        >
          <section
            className={styles.deleteDialog}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-event-title"
            aria-describedby="delete-event-message"
          >
            <div className={styles.deleteIcon}>
              <Trash2 aria-hidden="true" />
            </div>
            <h2 id="delete-event-title">Delete Event?</h2>
            <p id="delete-event-message">
              Are you sure you want to delete this event? Events with bookings
              cannot be deleted.
            </p>
            {deleteError && (
              <p className={styles.deleteError} role="alert">
                {deleteError}
              </p>
            )}
            <div className={styles.dialogActions}>
              <button
                className={styles.cancelButton}
                ref={cancelButtonRef}
                type="button"
                onClick={() => setEventToDelete(null)}
              >
                Cancel
              </button>
              <button
                className={styles.confirmDeleteButton}
                type="button"
                disabled={isDeleting}
                onClick={() => void confirmDelete()}
              >
                {isDeleting ? "Deleting…" : "Delete Event"}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
