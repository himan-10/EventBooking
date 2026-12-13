import type { Metadata } from "next";
import { Suspense } from "react";
import EventDetailsPage from "@/features/event-details/pages/EventDetailsPage";
import EventDetailsLoading from "@/features/event-details/components/EventDetailsLoading";

export async function generateMetadata({
  params,
}: PageProps<"/events/[id]">): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Event ${id} | Eventra`,
    description: "Event details and ticket booking.",
  };
}

type EventPageParams = {
  params: Promise<{ id: string }>;
};

export default function EventDetailsRoute({ params }: EventPageParams) {
  return (
    <Suspense fallback={<EventDetailsLoading />}>
      <EventDetailsRouteContent params={params} />
    </Suspense>
  );
}

async function EventDetailsRouteContent({ params }: EventPageParams) {
  const { id } = await params;
  return <EventDetailsPage eventId={id} />;
}
