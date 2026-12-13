"use client";

import {
  ArrowRight,
  Cpu,
  Gamepad2,
  Music,
  Palette,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import AppFooter from "@/shared/components/AppFooter";
import AppHeader from "@/shared/components/AppHeader";
import { eventCategories } from "@/shared/data/mockEvents";
import CategoryCard from "@/features/events/components/CategoryCard";
import EventCard from "@/features/events/components/EventCard";
import type { EventCategoryId } from "@/features/events/types/event.types";
import { useEventSearch } from "@/features/events/hooks/useEventSearch";
import { toEventItem } from "@/features/events/utils/eventMappers";
import styles from "./HomePage.module.scss";

const categoryIcons: Record<EventCategoryId, LucideIcon> = {
  music: Music,
  tech: Cpu,
  gaming: Gamepad2,
  arts: Palette,
  other: Sparkles,
};

function scrollToFeaturedEvents() {
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";

  document
    .getElementById("featured-events")
    ?.scrollIntoView({ behavior, block: "start" });
}

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<EventCategoryId | null>(null);
  const {
    events: apiEvents,
    isLoading,
    error,
    refresh,
  } = useEventSearch();
  const events = useMemo(() => apiEvents.map(toEventItem), [apiEvents]);
  const categories = useMemo(
    () =>
      eventCategories.map((category) => ({
        ...category,
        upcomingCount: events.filter(
          (event) => event.categoryId === category.id,
        ).length,
      })),
    [events],
  );
  const featuredEvent = events[0];

  const visibleEvents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return events.filter((event) => {
      const matchesCategory =
        selectedCategory === null || event.categoryId === selectedCategory;
      const searchableContent =
        `${event.title} ${event.category} ${event.venue} ${event.code}`.toLowerCase();
      const matchesQuery =
        normalizedQuery.length === 0 ||
        searchableContent.includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [events, query, selectedCategory]);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    scrollToFeaturedEvents();
  }

  function toggleCategory(categoryId: EventCategoryId) {
    setSelectedCategory((current) =>
      current === categoryId ? null : categoryId,
    );
    scrollToFeaturedEvents();
  }

  function clearFilters() {
    setQuery("");
    setSelectedCategory(null);
  }

  return (
    <main
      className={`${styles.home} min-h-screen bg-eventra-background text-eventra-text font-sans`}
    >
      <AppHeader />

      <section className={styles.hero}>
        <div className={`${styles.container} ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <div className={styles.seasonBadge}>
              <Sparkles aria-hidden="true" />
              <span>2026 LIVE SEASON NOW OPEN</span>
            </div>

            <h1 className="font-eventra-display">
              Discover Events.
              <br />
              <span>Create Memories.</span>
            </h1>

            <p className={styles.heroDescription}>
              From unforgettable live concerts to groundbreaking tech summits,
              discover experiences worth remembering. Find your next event and
              book your tickets effortlessly.
            </p>

            <form className={styles.searchForm} onSubmit={handleSearchSubmit}>
              <label className={styles.searchInput}>
                <Search aria-hidden="true" />
                <span className={styles.visuallyHidden}>Search events</span>
                <input
                  type="search"
                  placeholder="Search concerts, tech summits, or venues..."
                  value={query}
                  onChange={(event) => setQuery(event.currentTarget.value)}
                />
              </label>
              <button className={styles.searchButton} type="submit">
                Explore Events
                <ArrowRight aria-hidden="true" />
              </button>
            </form>

            <div className={styles.trustHighlights}>
              <span>
                <ShieldCheck aria-hidden="true" />
                Instant verified QR tickets
              </span>
              <span>
                <RotateCcw aria-hidden="true" />
                Flexible self-serve cancellation
              </span>
            </div>
          </div>

          <div className={styles.heroFeature}>
            <div
              className={styles.heroVisual}
              role="img"
              aria-label={featuredEvent?.imageAlt ?? "Eventra featured events"}
              style={{
                backgroundImage: featuredEvent
                  ? `linear-gradient(180deg, transparent 38%, rgb(10 14 24 / 92%) 100%), url("${featuredEvent.imageUrl}")`
                  : undefined,
              }}
            >
              <span className={styles.featuredLabel}>
                <Sparkles aria-hidden="true" />
                Featured Headliner
              </span>
              <div className={styles.featuredContent}>
                {featuredEvent ? (
                  <>
                    <span>{featuredEvent.category.toUpperCase()}</span>
                    <h2>{featuredEvent.title}</h2>
                    <Link
                      className={styles.featuredCta}
                      href={`/events/${encodeURIComponent(featuredEvent.id)}`}
                    >
                      From ${featuredEvent.price.toFixed(2)}
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </>
                ) : (
                  <>
                    <span>EVENTRA</span>
                    <h2>New experiences are on the way</h2>
                    <Link className={styles.featuredCta} href="/events">
                      Explore Events
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </>
                )}
              </div>
            </div>
            <div className={styles.imageCaption}>
              <span>One night. A thousand stories.</span>
              <span className={styles.imageDots} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.categorySection} aria-labelledby="category-title">
        <div className={styles.container}>
          <div className={styles.sectionHeading}>
            <div>
              <h2 id="category-title" className="font-eventra-display">
                Browse by Category
              </h2>
              <p>Find experiences that match your interests.</p>
            </div>
            <a className={styles.sectionLink} href="#featured-events">
              View All
              <ArrowRight aria-hidden="true" />
            </a>
          </div>

          <div className={styles.categoryGrid}>
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                icon={categoryIcons[category.id]}
                selected={selectedCategory === category.id}
                onSelect={() => toggleCategory(category.id)}
              />
            ))}
          </div>
        </div>
      </section>

      <section
        className={styles.eventsSection}
        id="featured-events"
        aria-labelledby="featured-title"
      >
        <div className={styles.container}>
          <div className={styles.sectionHeading}>
            <div>
              <h2 id="featured-title" className="font-eventra-display">
                Featured Events
              </h2>
              <p>Handpicked experiences you don&apos;t want to miss.</p>
            </div>
            <button
              className={styles.sectionLink}
              type="button"
              onClick={clearFilters}
            >
              View All Events
              <ArrowRight aria-hidden="true" />
            </button>
          </div>

          {(query || selectedCategory) && (
            <div className={styles.filterSummary}>
              <span>
                {visibleEvents.length}{" "}
                {visibleEvents.length === 1 ? "event" : "events"} found
                {selectedCategory &&
                  ` in ${eventCategories.find((category) => category.id === selectedCategory)?.title}`}
                {query && ` for “${query.trim()}”`}
              </span>
              <button type="button" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          )}

          {error ? (
            <div className={styles.emptyState} role="alert">
              <Search aria-hidden="true" />
              <h3>Events couldn&apos;t load</h3>
              <p>{error}</p>
              <button type="button" onClick={refresh}>
                Try again
              </button>
            </div>
          ) : isLoading ? (
            <div className={styles.emptyState} role="status">
              Loading upcoming events…
            </div>
          ) : visibleEvents.length > 0 ? (
            <div className={styles.eventsGrid}>
              {visibleEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState} role="status">
              <Search aria-hidden="true" />
              <h3>No matching events</h3>
              <p>Try a different search or clear the current filters.</p>
              <button type="button" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      <AppFooter />
    </main>
  );
}
