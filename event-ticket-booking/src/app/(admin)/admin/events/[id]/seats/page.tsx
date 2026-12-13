import { Suspense } from "react";
import AddSeatsPage from "@/features/admin/pages/AddSeatsPage";

type Props = {
  params: Promise<{ id: string }>;
};

async function AdminEventSeatsContent({ params }: Props) {
  const { id } = await params;
  return <AddSeatsPage key={id} eventId={id} />;
}

export default function AdminEventSeatsRoute({ params }: Props) {
  return (
    <Suspense
      fallback={<div role="status">Loading seat inventory...</div>}
    >
      <AdminEventSeatsContent params={params} />
    </Suspense>
  );
}
