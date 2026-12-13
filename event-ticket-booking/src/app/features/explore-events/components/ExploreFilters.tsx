"use client";

import { Search } from "lucide-react";
import type { ChangeEvent } from "react";
import type { EventCategoryId } from "@/features/events/types/event.types";
import styles from "./ExploreFilters.module.scss";

export type DateFilter = "any" | "next-30-days";
export type PriceFilter = "all" | "under-100" | "100-200" | "over-200";

type Props = {
  query: string;
  category: "all" | EventCategoryId;
  dateFilter: DateFilter;
  priceFilter: PriceFilter;
  onQueryChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onCategoryChange: (value: "all" | EventCategoryId) => void;
  onDateChange: (value: DateFilter) => void;
  onPriceChange: (value: PriceFilter) => void;
};

const categoryOptions: Array<{ value: "all" | EventCategoryId; label: string }> = [
  { value: "all", label: "All Categories" },
  { value: "music", label: "Music" },
  { value: "tech", label: "Tech & SaaS" },
  { value: "gaming", label: "Gaming" },
  { value: "arts", label: "Arts & Culture" },
];

export default function ExploreFilters({
  query,
  category,
  dateFilter,
  priceFilter,
  onQueryChange,
  onCategoryChange,
  onDateChange,
  onPriceChange,
}: Props) {
  return (
    <section className={styles.filterBar} aria-label="Event filters">
      <label className={styles.searchField}>
        <Search aria-hidden="true" />
        <span className={styles.visuallyHidden}>Search events</span>
        <input
          type="search"
          value={query}
          onChange={onQueryChange}
          placeholder="Search by event name, code, or venue..."
        />
      </label>
      <label className={styles.selectField}>
        <span className={styles.visuallyHidden}>Category</span>
        <select
          value={category}
          onChange={(event) => onCategoryChange(event.currentTarget.value as "all" | EventCategoryId)}
        >
          {categoryOptions.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>
      <label className={styles.selectField}>
        <span className={styles.visuallyHidden}>Date</span>
        <select
          value={dateFilter}
          onChange={(event) => onDateChange(event.currentTarget.value as DateFilter)}
        >
          <option value="any">Any Date</option>
          <option value="next-30-days">Next 30 Days</option>
        </select>
      </label>
      <label className={styles.selectField}>
        <span className={styles.visuallyHidden}>Price range</span>
        <select
          value={priceFilter}
          onChange={(event) => onPriceChange(event.currentTarget.value as PriceFilter)}
        >
          <option value="all">All Prices</option>
          <option value="under-100">Under $100</option>
          <option value="100-200">$100 – $200</option>
          <option value="over-200">$200+</option>
        </select>
      </label>
    </section>
  );
}
