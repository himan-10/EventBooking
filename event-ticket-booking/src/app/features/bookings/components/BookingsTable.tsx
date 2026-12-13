"use client";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import {
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { useMemo } from "react";
import type { Booking } from "../types/booking.types";
import styles from "./BookingsTable.module.scss";

const PAGE_SIZE = 5;

type Props = {
  bookings: Booking[];
  onCancel: (booking: Booking) => void;
  onReceipt: (booking: Booking) => void;
};

function BookingStatusBadge({ status }: { status: Booking["status"] }) {
  const label = status[0].toUpperCase() + status.slice(1);
  return <span className={`${styles.statusBadge} ${styles[status]}`}>{label}</span>;
}

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});
const columnHelper = createColumnHelper<typeof features, Booking>();

export default function BookingsTable({ bookings, onCancel, onReceipt }: Props) {
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("id", {
          header: "Booking ID",
          cell: ({ row }) => (
            <span className={styles.bookingId}>{row.original.id}</span>
          ),
        }),
        columnHelper.accessor("eventName", {
          id: "event",
          header: "Event & Venue",
          cell: ({ row }) => (
            <div className={styles.eventCell}>
              {row.original.eventId ? (
                <Link href={`/events/${row.original.eventId}`}>
                  {row.original.eventName}
                </Link>
              ) : (
                <span>{row.original.eventName}</span>
              )}
              <span>
                <MapPin aria-hidden="true" />
                {row.original.venue}
              </span>
            </div>
          ),
        }),
        columnHelper.accessor((booking) => Date.parse(booking.eventDate), {
          id: "eventDate",
          header: "Event Date",
          cell: ({ row }) => (
            <span className={styles.dateCell}>
              <CalendarDays aria-hidden="true" />
              {row.original.eventDate}
            </span>
          ),
        }),
        columnHelper.accessor("quantity", {
          header: "Qty",
          cell: ({ row }) => (
            <span className={styles.numericCell}>{row.original.quantity}</span>
          ),
        }),
        columnHelper.accessor("totalPrice", {
          header: "Total Price",
          cell: ({ row }) => (
            <span className={styles.priceCell}>
              ${row.original.totalPrice.toFixed(2)}
            </span>
          ),
        }),
        columnHelper.accessor("status", {
          header: "Status",
          cell: ({ row }) => <BookingStatusBadge status={row.original.status} />,
        }),
        columnHelper.display({
          id: "actions",
          header: "Actions",
          cell: ({ row }) => {
            const booking = row.original;
            return (
              <div className={styles.actions}>
                {booking.status === "cancelled" ? (
                  <button
                    className={styles.receiptButton}
                    type="button"
                    onClick={() => onReceipt(booking)}
                  >
                    Receipt
                  </button>
                ) : booking.eventId ? (
                  <Link
                    className={styles.viewButton}
                    href={`/events/${booking.eventId}`}
                  >
                    View
                  </Link>
                ) : (
                  <button
                    className={styles.receiptButton}
                    type="button"
                    onClick={() => onReceipt(booking)}
                  >
                    Receipt
                  </button>
                )}
                {booking.status === "confirmed" && (
                  <button
                    className={styles.cancelButton}
                    type="button"
                    onClick={() => onCancel(booking)}
                  >
                    Cancel
                  </button>
                )}
              </div>
            );
          },
        }),
      ]),
    [onCancel, onReceipt],
  );
  const table = useTable({
    features,
    columns,
    data: bookings,
    enableSortingRemoval: false,
    sortDescFirst: false,
    autoResetPageIndex: true,
    initialState: {
      pagination: { pageIndex: 0, pageSize: PAGE_SIZE },
    },
  });
  const { pageIndex, pageSize } = table.state.pagination;
  const rowCount = table.getRowCount();
  const pageCount = table.getPageCount();
  const firstRow = rowCount === 0 ? 0 : pageIndex * pageSize + 1;
  const lastRow = Math.min((pageIndex + 1) * pageSize, rowCount);

  return (
    <>
      <div className={styles.tableScroller}>
      <table className={styles.table}>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const sortDirection = header.column.getIsSorted();
                const canSort =
                  !header.isPlaceholder && header.column.getCanSort();

                return (
                  <th
                    key={header.id}
                    scope="col"
                    aria-sort={
                      sortDirection === "asc"
                        ? "ascending"
                        : sortDirection === "desc"
                          ? "descending"
                          : undefined
                    }
                  >
                    {header.isPlaceholder ? null : canSort ? (
                      <button
                        className={`${styles.sortButton} ${
                          sortDirection ? styles.sorted : ""
                        }`}
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        <table.FlexRender header={header} />
                        {sortDirection === "asc" ? (
                          <ArrowUp
                            className={styles.sortIcon}
                            aria-hidden="true"
                          />
                        ) : sortDirection === "desc" ? (
                          <ArrowDown
                            className={styles.sortIcon}
                            aria-hidden="true"
                          />
                        ) : (
                          <ArrowUpDown
                            className={styles.sortIcon}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    ) : (
                      <table.FlexRender header={header} />
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getAllCells().map((cell) => (
                <td key={cell.id}>
                  <table.FlexRender cell={cell} />
                </td>
              ))}
            </tr>
          ))}
          {table.getRowModel().rows.length === 0 && (
            <tr>
              <td className={styles.noResults} colSpan={7}>
                No bookings match your search.
              </td>
            </tr>
          )}
        </tbody>
      </table>
      </div>
      <nav className={styles.pagination} aria-label="Bookings pagination">
        <p>
          Showing {firstRow}–{lastRow} of {rowCount} bookings
        </p>
        <div className={styles.pageControls}>
          <button
            type="button"
            aria-label="Previous page"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            <ChevronLeft aria-hidden="true" />
            <span>Previous</span>
          </button>
          {pageCount > 0 && (
            <span className={styles.pageNumber} aria-current="page">
              {pageIndex + 1}
            </span>
          )}
          <button
            type="button"
            aria-label="Next page"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            <span>Next</span>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </nav>
    </>
  );
}
