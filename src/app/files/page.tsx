import { ProtectedRoute } from "@/components/protected-route";
import { PublicFilesPage } from "@/components/files/public-files-page";

export default function FilesPage() {
  return (
    <ProtectedRoute>
      <PublicFilesPage />
    </ProtectedRoute>
  );
}
