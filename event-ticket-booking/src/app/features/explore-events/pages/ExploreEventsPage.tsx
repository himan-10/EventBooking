"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import AppFooter from "@/shared/components/AppFooter";
import AppHeader from "@/shared/components/AppHeader";
import type { EventCategoryId } from "@/features/events/types/event.types";
import { useEventSearch } from "@/features/events/hooks/useEventSearch";
import { toEventItem } from "@/features/events/utils/eventMappers";
import ExploreEventsContainer from "../components/ExploreEventsContainer";
import ExploreFilters, {
  type DateFilter,
  type PriceFilter,
} from "../components/ExploreFilters";
import ExplorePageHeader, {
  type ExploreViewMode,
} from "../components/ExplorePageHeader";
import ExplorePagination from "../components/ExplorePagination";
import ExploreResultsSummary from "../components/ExploreResultsSummary";
import styles from "./ExploreEventsPage.module.scss";

const categoryNames: Partial<Record<EventCategoryId, string>> = {
  music: "Music & Concerts",
  tech: "Tech & SaaS",
  gaming: "Esports & Gaming",
  arts: "Arts & Culture",
};

export default function ExploreEventsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | EventCategoryId>("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("any");
  const [priceFilter, setPriceFilter] = useState<PriceFilter>("all");
  const [viewMode, setViewMode] = useState<ExploreViewMode>("grid");
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);

  const search = useMemo(() => {
    const filters: {
      query?: string;
      category?: string;
      startDate?: string;
      endDate?: string;
      maxPrice?: number;
      minPrice?: number;
    } = {};
    if (query.trim()) filters.query = query.trim();
    if (category !== "all" && categoryNames[category]) {
      filters.category = categoryNames[category];
    }
    if (dateFilter === "next-30-days") {
      const today = new Date();
      const end = new Date(today);
      end.setDate(end.getDate() + 30);
      filters.startDate = today.toISOString().slice(0, 10);
      filters.endDate = end.toISOString().slice(0, 10);
    }
    if (priceFilter === "under-100") filters.maxPrice = 99.99;
    if (priceFilter === "100-200") {
      filters.minPrice = 100;
      filters.maxPrice = 200;
    }
    if (priceFilter === "over-200") filters.minPrice = 200.01;
    return filters;
  }, [category, dateFilter, priceFilter, query]);
  const {
    events: apiEvents,
    isLoading: eventsLoading,
    error: eventsError,
    refresh,
  } = useEventSearch(search);
  const filteredEvents = useMemo(
    () => apiEvents.map(toEventItem),
    [apiEvents],
  );

  const eventsPerPage = 6;
  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / eventsPerPage));
  const safePage = Math.min(page, totalPages);
  const pageEvents = filteredEvents.slice(
    (safePage - 1) * eventsPerPage,
    safePage * eventsPerPage,
  );

  function updateFilters(resetValue: () => void) {
    resetValue();
    setPage(1);
  }

  function clearFilters() {
    setQuery("");
    setCategory("all");
    setDateFilter("any");
    setPriceFilter("all");
    setPage(1);
  }

  function handleSearch(event: ChangeEvent<HTMLInputElement>) {
    setQuery(event.currentTarget.value);
    setPage(1);
  }

  function previewLoading() {
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 900);
  }

  return (
    <main className={`${styles.page} min-h-screen bg-eventra-background text-eventra-text`}>
      <AppHeader active="explore" />

      <div className={styles.container}>
        <ExplorePageHeader
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onPreviewLoading={previewLoading}
        />
        <ExploreFilters
          query={query}
          category={category}
          dateFilter={dateFilter}
          priceFilter={priceFilter}
          onQueryChange={handleSearch}
          onCategoryChange={(value) => updateFilters(() => setCategory(value))}
          onDateChange={(value) => updateFilters(() => setDateFilter(value))}
          onPriceChange={(value) => updateFilters(() => setPriceFilter(value))}
        />
        <ExploreResultsSummary count={filteredEvents.length} onReset={clearFilters} />
        {eventsError && (
          <div className={styles.apiError} role="alert">
            <span>{eventsError}</span>
            <button type="button" onClick={refresh}>
              Try again
            </button>
          </div>
        )}
        <ExploreEventsContainer
          events={pageEvents}
          viewMode={viewMode}
          isLoading={isLoading || eventsLoading}
          onClearFilters={clearFilters}
        />
        {!isLoading && filteredEvents.length > 0 && (
          <ExplorePagination
            page={safePage}
            totalPages={totalPages}
            totalCount={filteredEvents.length}
            pageSize={eventsPerPage}
            onPageChange={setPage}
          />
        )}
      </div>

      <AppFooter />
    </main>
  );
}
