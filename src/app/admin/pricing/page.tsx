import { PageHeader } from "@/components/admin/page-header";
import { PricingManager } from "@/components/admin/pricing-manager";
import { createClient } from "@/lib/supabase/server";
import type { PricingRule } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPricingPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("pricing_rules")
    .select("*")
    .order("created_at");

  const rules = (data as PricingRule[]) ?? [];

  return (
    <>
      <PageHeader
        title="Pricing Management"
        description="Set weekday, weekend, holiday rates and promotional discounts."
      />
      <PricingManager rules={rules} />
    </>
  );
}
