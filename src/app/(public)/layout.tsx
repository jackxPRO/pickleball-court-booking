import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MessengerButton } from "@/components/layout/messenger-button";
import { getWebsiteSettings } from "@/lib/data";
import { BUSINESS } from "@/lib/constants";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getWebsiteSettings();
  const messengerHref =
    settings.messenger && settings.messenger !== "https://m.me/"
      ? settings.messenger
      : settings.facebook ?? BUSINESS.facebook;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader logoUrl={settings.logo_url} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
      <MessengerButton href={messengerHref} />
    </div>
  );
}
