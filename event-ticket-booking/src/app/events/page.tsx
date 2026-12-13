import type { Metadata } from "next";
import ExploreEventsPage from "@/features/explore-events/pages/ExploreEventsPage";

export const metadata: Metadata = {
  title: "Explore Events | Eventra",
  description:
    "Search, filter, and discover live events, conferences, exhibitions, and festivals.",
};

export default function EventsPage() {
  return <ExploreEventsPage />;
}
