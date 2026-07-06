import { PageHeader } from "@/components/admin/page-header";
import { CalendarView } from "@/components/admin/calendar-view";
import { getActiveCourts } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminCalendarPage() {
  const courts = await getActiveCourts();

  return (
    <>
      <PageHeader
        title="Calendar"
        description="Daily schedule across all courts."
      />
      <CalendarView courts={courts} />
    </>
  );
}
