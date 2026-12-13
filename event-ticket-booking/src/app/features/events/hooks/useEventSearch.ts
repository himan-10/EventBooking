"use client";

import { useEffect, useMemo, useState } from "react";
import {
  listEvents,
  searchEvents,
  type ApiEvent,
  type EventSearch,
} from "@/shared/api/eventsApi";
import { getApiErrorMessage } from "@/shared/api/apiClient";

export function useEventSearch(search: EventSearch = {}) {
  const searchKey = JSON.stringify(search);
  const [events, setEvents] = useState<ApiEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  const params = useMemo(
    () => JSON.parse(searchKey) as EventSearch,
    [searchKey],
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setIsLoading(true);
      setError(null);
      const hasFilters = Object.values(params).some(
        (value) => value !== undefined && value !== "",
      );
      const request = hasFilters
        ? searchEvents(params, controller.signal)
        : listEvents(controller.signal);

      void request
        .then(setEvents)
        .catch((requestError: unknown) => {
          if (!controller.signal.aborted) {
            setError(getApiErrorMessage(requestError, "Could not load events."));
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoading(false);
        });
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [params, refreshVersion]);

  return {
    events,
    isLoading,
    error,
    refresh: () => setRefreshVersion((version) => version + 1),
  };
}
