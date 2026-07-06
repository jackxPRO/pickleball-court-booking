import { PageHeader } from "@/components/admin/page-header";
import { PaymentMethodsManager } from "@/components/admin/payment-methods-manager";
import { PaymentSettingsForm } from "@/components/admin/payment-settings-form";
import { getPaymentSettings, getPaymentMethods } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminPaymentPage() {
  const [settings, methods] = await Promise.all([
    getPaymentSettings(),
    getPaymentMethods(),
  ]);

  return (
    <>
      <PageHeader
        title="Payment Settings"
        description="Manage GCash, InstaPay and bank QR codes, plus payment instructions."
      />
      <div className="space-y-8">
        <PaymentMethodsManager methods={methods} />
        <div>
          <h3 className="mb-4 font-display text-lg font-bold text-white">
            Instructions &amp; Reservation Hold
          </h3>
          <PaymentSettingsForm settings={settings} />
        </div>
      </div>
    </>
  );
}
