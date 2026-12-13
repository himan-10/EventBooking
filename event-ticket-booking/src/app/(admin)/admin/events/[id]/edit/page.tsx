import { Suspense } from "react";
import AddEditEventPage from "@/features/admin/pages/AddEditEventPage";

type Props = {
  params: Promise<{ id: string }>;
};

async function EditAdminEventContent({ params }: Props) {
  const { id } = await params;
  return <AddEditEventPage eventId={id} />;
}

export default function EditAdminEventRoute({ params }: Props) {
  return (
    <Suspense fallback={<div role="status">Loading event...</div>}>
      <EditAdminEventContent params={params} />
    </Suspense>
  );
}
