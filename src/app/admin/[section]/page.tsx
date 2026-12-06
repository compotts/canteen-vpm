import { notFound } from "next/navigation";
import { ProtectedRoute } from "@/components/protected-route";
import { AdminView } from "@/components/admin/admin-view";
import { isAdminSection } from "@/lib/admin-navigation";

export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!isAdminSection(section)) notFound();
  return (
    <ProtectedRoute>
      <AdminView section={section} />
    </ProtectedRoute>
  );
}
