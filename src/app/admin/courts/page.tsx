import { PageHeader } from "@/components/admin/page-header";
import { CourtsManager } from "@/components/admin/courts-manager";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/utils";
import type { Court, CourtBlock } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminCourtsPage() {
  const supabase = createClient();
  const [courtsRes, blocksRes] = await Promise.all([
    supabase.from("courts").select("*").order("display_order"),
    supabase
      .from("court_blocks")
      .select("*")
      .gte("block_date", todayISO())
      .order("block_date"),
  ]);

  const courts = (courtsRes.data as Court[]) ?? [];
  const blocks = (blocksRes.data as CourtBlock[]) ?? [];

  return (
    <>
      <PageHeader
        title="Court Management"
        description="Add, rename, enable/disable and block courts for maintenance."
      />
      <CourtsManager courts={courts} blocks={blocks} />
    </>
  );
}
