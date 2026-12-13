import { Suspense } from "react";
import type { ReactNode } from "react";
import AdminLayout from "@/shared/layouts/AdminLayout";
import RequireAuth from "@/shared/auth/RequireAuth";
import { AdminEventsProvider } from "@/features/admin/state/AdminEventsProvider";

export default function AdminRouteLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RequireAuth roles={["admin"]}>
      <AdminEventsProvider>
        <Suspense
          fallback={
            <div
              role="status"
              style={{
                display: "grid",
                minHeight: "100vh",
                placeItems: "center",
                background: "#0F131D",
                color: "#CCC3D8",
                fontSize: "13px",
              }}
            >
              Loading admin console...
            </div>
          }
        >
          <AdminLayout>{children}</AdminLayout>
        </Suspense>
      </AdminEventsProvider>
    </RequireAuth>
  );
}
