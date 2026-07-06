"use client";

import { useState, useTransition } from "react";
import { Save, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ImageUpload } from "@/components/admin/image-upload";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { updateWebsiteSettings, upsertAnnouncement, deleteAnnouncement, upsertFaq, deleteFaq } from "@/app/actions/admin-cms";
import type { WebsiteSettings, Announcement, Faq } from "@/types/database";

const TABS = ["General", "Homepage", "Contact", "Announcements", "FAQs"] as const;
type Tab = (typeof TABS)[number];

export function CmsManager({
  settings,
  announcements,
  faqs,
}: {
  settings: WebsiteSettings;
  announcements: Announcement[];
  faqs: Faq[];
}) {
  const [tab, setTab] = useState<Tab>("General");

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2 border-b border-white/10 pb-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              tab === t
                ? "bg-gold-gradient text-brand-green-900"
                : "text-stone-300 hover:bg-white/5"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "General" && <GeneralTab settings={settings} />}
      {tab === "Homepage" && <HomepageTab settings={settings} />}
      {tab === "Contact" && <ContactTab settings={settings} />}
      {tab === "Announcements" && <AnnouncementsTab items={announcements} />}
      {tab === "FAQs" && <FaqsTab faqs={faqs} />}
    </>
  );
}

function useSaver() {
  const [pending, startTransition] = useTransition();
  const save = (patch: Partial<WebsiteSettings>) =>
    startTransition(async () => {
      const res = await updateWebsiteSettings(patch);
      if (res?.error) toast.error(res.error);
      else toast.success("Saved");
    });
  return { pending, save };
}

function Field({
  label,
  value,
  onChange,
  textarea,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  textarea?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      {textarea ? (
        <textarea
          className="input min-h-[90px]"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          className="input"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

function GeneralTab({ settings }: { settings: WebsiteSettings }) {
  const { pending, save } = useSaver();
  const [f, setF] = useState({
    business_name: settings.business_name,
    website_title: settings.website_title,
    business_description: settings.business_description ?? "",
    about_us: settings.about_us ?? "",
    vision: settings.vision ?? "",
    mission: settings.mission ?? "",
    operating_hours: settings.operating_hours,
    rental_rate: settings.rental_rate,
    currency: settings.currency,
    number_of_courts: settings.number_of_courts,
    logo_url: settings.logo_url,
    favicon_url: settings.favicon_url,
  });

  return (
    <div className="space-y-6">
      <div className="card grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="label">Business Logo</label>
          <ImageUpload
            value={f.logo_url}
            folder="branding"
            label="Upload logo"
            onUploaded={(url) => setF({ ...f, logo_url: url })}
            onCleared={() => setF({ ...f, logo_url: null })}
          />
        </div>
        <div className="space-y-2">
          <label className="label">Favicon</label>
          <ImageUpload
            value={f.favicon_url}
            folder="branding"
            label="Upload favicon"
            onUploaded={(url) => setF({ ...f, favicon_url: url })}
            onCleared={() => setF({ ...f, favicon_url: null })}
          />
        </div>
      </div>

      <div className="card grid gap-4 sm:grid-cols-2">
        <Field label="Business Name" value={f.business_name} onChange={(v) => setF({ ...f, business_name: v })} />
        <Field label="Website Title" value={f.website_title} onChange={(v) => setF({ ...f, website_title: v })} />
        <Field label="Operating Hours" value={f.operating_hours} onChange={(v) => setF({ ...f, operating_hours: v })} />
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="label">Rate (₱)</label>
            <input type="number" className="input" value={f.rental_rate} onChange={(e) => setF({ ...f, rental_rate: Number(e.target.value) })} />
          </div>
          <div>
            <label className="label">Currency</label>
            <input className="input" value={f.currency} onChange={(e) => setF({ ...f, currency: e.target.value })} />
          </div>
          <div>
            <label className="label">Courts</label>
            <input type="number" className="input" value={f.number_of_courts} onChange={(e) => setF({ ...f, number_of_courts: Number(e.target.value) })} />
          </div>
        </div>
        <div className="sm:col-span-2">
          <Field label="Business Description" value={f.business_description} onChange={(v) => setF({ ...f, business_description: v })} textarea />
        </div>
        <Field label="About Us" value={f.about_us} onChange={(v) => setF({ ...f, about_us: v })} textarea />
        <div className="grid gap-4">
          <Field label="Vision" value={f.vision} onChange={(v) => setF({ ...f, vision: v })} textarea />
          <Field label="Mission" value={f.mission} onChange={(v) => setF({ ...f, mission: v })} textarea />
        </div>
      </div>

      <div className="flex justify-end">
        <button className="btn-primary" disabled={pending} onClick={() => save(f)}>
          <Save size={16} /> Save General Settings
        </button>
      </div>
    </div>
  );
}

function HomepageTab({ settings }: { settings: WebsiteSettings }) {
  const { pending, save } = useSaver();
  const [f, setF] = useState({
    hero_title: settings.hero_title,
    hero_subtitle: settings.hero_subtitle,
    hero_banner_url: settings.hero_banner_url,
    facility_rules: settings.facility_rules ?? "",
  });

  return (
    <div className="space-y-6">
      <div className="card space-y-4">
        <div className="space-y-2">
          <label className="label">Hero Banner</label>
          <ImageUpload
            value={f.hero_banner_url}
            folder="homepage"
            label="Upload banner"
            onUploaded={(url) => setF({ ...f, hero_banner_url: url })}
            onCleared={() => setF({ ...f, hero_banner_url: null })}
          />
        </div>
        <Field label="Hero Title" value={f.hero_title} onChange={(v) => setF({ ...f, hero_title: v })} />
        <Field label="Hero Subtitle" value={f.hero_subtitle} onChange={(v) => setF({ ...f, hero_subtitle: v })} textarea />
        <Field label="Facility Rules" value={f.facility_rules} onChange={(v) => setF({ ...f, facility_rules: v })} textarea />
      </div>
      <div className="flex justify-end">
        <button className="btn-primary" disabled={pending} onClick={() => save(f)}>
          <Save size={16} /> Save Homepage
        </button>
      </div>
    </div>
  );
}

function ContactTab({ settings }: { settings: WebsiteSettings }) {
  const { pending, save } = useSaver();
  const [f, setF] = useState({
    contact_number: settings.contact_number ?? "",
    mobile_number: settings.mobile_number ?? "",
    email: settings.email ?? "",
    address: settings.address ?? "",
    maps_link: settings.maps_link ?? "",
    facebook: settings.facebook ?? "",
    messenger: settings.messenger ?? "",
    instagram: settings.instagram ?? "",
  });

  return (
    <div className="space-y-6">
      <div className="card grid gap-4 sm:grid-cols-2">
        <Field label="Contact Number" value={f.contact_number} onChange={(v) => setF({ ...f, contact_number: v })} />
        <Field label="Mobile Number" value={f.mobile_number} onChange={(v) => setF({ ...f, mobile_number: v })} />
        <Field label="Email Address" value={f.email} onChange={(v) => setF({ ...f, email: v })} />
        <Field label="Business Address" value={f.address} onChange={(v) => setF({ ...f, address: v })} />
        <Field label="Google Maps Link" value={f.maps_link} onChange={(v) => setF({ ...f, maps_link: v })} />
        <Field label="Facebook Page" value={f.facebook} onChange={(v) => setF({ ...f, facebook: v })} />
        <Field label="Messenger Link" value={f.messenger} onChange={(v) => setF({ ...f, messenger: v })} />
        <Field label="Instagram" value={f.instagram} onChange={(v) => setF({ ...f, instagram: v })} />
      </div>
      <div className="flex justify-end">
        <button className="btn-primary" disabled={pending} onClick={() => save(f)}>
          <Save size={16} /> Save Contact Info
        </button>
      </div>
    </div>
  );
}

function AnnouncementsTab({ items }: { items: Announcement[] }) {
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<Partial<Announcement> | null>(null);

  const run = (fn: () => Promise<{ error?: string }>, msg: string, after?: () => void) =>
    startTransition(async () => {
      const res = await fn();
      if (res?.error) toast.error(res.error);
      else {
        toast.success(msg);
        after?.();
      }
    });

  return (
    <>
      <div className="mb-4 flex justify-end">
        <button className="btn-primary" onClick={() => setEditing({ type: "announcement", active: true })}>
          <Plus size={16} /> New
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.length === 0 && (
          <p className="text-sm text-stone-400">No announcements yet.</p>
        )}
        {items.map((a) => (
          <div key={a.id} className="card space-y-2">
            <div className="flex items-center justify-between">
              <Badge className="border-brand-gold/30 bg-brand-gold/10 text-brand-gold">
                {a.type}
              </Badge>
              {!a.active && <span className="text-xs text-stone-500">Inactive</span>}
            </div>
            <h4 className="font-display font-bold text-white">{a.title}</h4>
            {a.description && (
              <p className="line-clamp-2 text-sm text-stone-400">{a.description}</p>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button className="btn-ghost px-3 py-1.5 text-xs" onClick={() => setEditing(a)}>
                Edit
              </button>
              <button
                className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                onClick={() => run(() => deleteAnnouncement(a.id), "Deleted")}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <AnnouncementModal
          item={editing}
          onClose={() => setEditing(null)}
          pending={pending}
          run={run}
        />
      )}
    </>
  );
}

function AnnouncementModal({
  item,
  onClose,
  pending,
  run,
}: {
  item: Partial<Announcement>;
  onClose: () => void;
  pending: boolean;
  run: (fn: () => Promise<{ error?: string }>, msg: string, after?: () => void) => void;
}) {
  const [f, setF] = useState({
    id: item.id,
    title: item.title ?? "",
    description: item.description ?? "",
    image_url: item.image_url ?? null,
    type: (item.type ?? "announcement") as Announcement["type"],
    start_date: item.start_date ?? "",
    end_date: item.end_date ?? "",
    active: item.active ?? true,
  });

  return (
    <Modal open onClose={onClose} title={item.id ? "Edit" : "New Announcement"} maxWidth="max-w-xl">
      <div className="space-y-3">
        <ImageUpload
          value={f.image_url}
          folder="announcements"
          label="Upload poster"
          onUploaded={(url) => setF({ ...f, image_url: url })}
          onCleared={() => setF({ ...f, image_url: null })}
        />
        <Field label="Title" value={f.title} onChange={(v) => setF({ ...f, title: v })} />
        <Field label="Description" value={f.description} onChange={(v) => setF({ ...f, description: v })} textarea />
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="label">Type</label>
            <select className="input" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as Announcement["type"] })}>
              <option value="announcement">Announcement</option>
              <option value="promotion">Promotion</option>
              <option value="event">Event</option>
              <option value="tournament">Tournament</option>
            </select>
          </div>
          <div>
            <label className="label">Start</label>
            <input type="date" className="input [color-scheme:dark]" value={f.start_date} onChange={(e) => setF({ ...f, start_date: e.target.value })} />
          </div>
          <div>
            <label className="label">End</label>
            <input type="date" className="input [color-scheme:dark]" value={f.end_date} onChange={(e) => setF({ ...f, end_date: e.target.value })} />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-stone-300">
          <input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} className="h-4 w-4 accent-brand-gold" />
          Active (visible on website)
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button
            className="btn-primary"
            disabled={pending || !f.title}
            onClick={() =>
              run(
                () => upsertAnnouncement({ ...f, start_date: f.start_date || null, end_date: f.end_date || null }),
                "Saved",
                onClose
              )
            }
          >
            <Save size={16} /> Save
          </button>
        </div>
      </div>
    </Modal>
  );
}

function FaqsTab({ faqs }: { faqs: Faq[] }) {
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<Partial<Faq> | null>(null);

  const run = (fn: () => Promise<{ error?: string }>, msg: string, after?: () => void) =>
    startTransition(async () => {
      const res = await fn();
      if (res?.error) toast.error(res.error);
      else {
        toast.success(msg);
        after?.();
      }
    });

  return (
    <>
      <div className="mb-4 flex justify-end">
        <button className="btn-primary" onClick={() => setEditing({ active: true })}>
          <Plus size={16} /> New FAQ
        </button>
      </div>
      <div className="space-y-3">
        {faqs.length === 0 && <p className="text-sm text-stone-400">No FAQs yet.</p>}
        {faqs.map((faq) => (
          <div key={faq.id} className="card flex items-start justify-between gap-4">
            <div>
              <p className="font-medium text-white">{faq.question}</p>
              <p className="mt-1 text-sm text-stone-400">{faq.answer}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button className="btn-ghost px-3 py-1.5 text-xs" onClick={() => setEditing(faq)}>
                Edit
              </button>
              <button
                className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                onClick={() => run(() => deleteFaq(faq.id), "Deleted")}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <FaqModal item={editing} onClose={() => setEditing(null)} pending={pending} run={run} />
      )}
    </>
  );
}

function FaqModal({
  item,
  onClose,
  pending,
  run,
}: {
  item: Partial<Faq>;
  onClose: () => void;
  pending: boolean;
  run: (fn: () => Promise<{ error?: string }>, msg: string, after?: () => void) => void;
}) {
  const [f, setF] = useState({
    id: item.id,
    question: item.question ?? "",
    answer: item.answer ?? "",
    active: item.active ?? true,
  });

  return (
    <Modal open onClose={onClose} title={item.id ? "Edit FAQ" : "New FAQ"}>
      <div className="space-y-3">
        <Field label="Question" value={f.question} onChange={(v) => setF({ ...f, question: v })} />
        <Field label="Answer" value={f.answer} onChange={(v) => setF({ ...f, answer: v })} textarea />
        <div className="flex justify-end gap-2 pt-2">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button
            className="btn-primary"
            disabled={pending || !f.question || !f.answer}
            onClick={() => run(() => upsertFaq(f), "Saved", onClose)}
          >
            <Save size={16} /> Save
          </button>
        </div>
      </div>
    </Modal>
  );
}
