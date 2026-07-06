import { PageHeader } from "@/components/admin/page-header";
import { ResetPanel } from "@/components/admin/reset-panel";
import { getCurrentAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminResetPage() {
  const me = await getCurrentAdmin();

  return (
    <>
      <PageHeader
        title="Danger Zone"
        description="Reset the entire database back to defaults."
      />
      <ResetPanel adminEmail={me?.email ?? ""} />
    </>
  );
}
