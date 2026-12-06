import { ProtectedRoute } from "@/components/protected-route";
import { AdminView } from "@/components/admin/admin-view";

export default function Page() {
  return (
    <ProtectedRoute>
      <AdminView section="allergens" />
    </ProtectedRoute>
  );
}
