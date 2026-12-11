import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Plush } from "@/components/board/parts";

const VOICES = [
  { key: "friendly_ny", label: "Friendly NY" },
  { key: "calm", label: "Calm and steady" },
  { key: "upbeat", label: "Quick and upbeat" },
];
const CHANNELS = [
  { key: "sms", label: "Text" },
  { key: "voice", label: "Call" },
  { key: "whatsapp", label: "WhatsApp" },
];
const CADENCE = [
  { key: "weekly", label: "Weekly" },
  { key: "biweekly", label: "Every 2 weeks" },
  { key: "monthly", label: "Monthly" },
  { key: "on_news", label: "Only when something happens" },
];
const SITE = [
  { key: "full_site", label: "Full website" },
  { key: "blog", label: "Blog for my site" },
  { key: "pages_only", label: "Just the answer pages" },
];

function Choice({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          onClick={() => onChange(o.key)}
          className={`rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors ${
            value === o.key ? "border-primary bg-primary text-white" : "border-border bg-card text-foreground hover:border-primary"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="space-y-3 border-b border-border pb-5">
      <h3 className="font-heading text-lg font-extrabold">{title}</h3>
      {children}
    </section>
  );
}

// "Your guy" settings. UI only for now: Save keeps the choices on this page;
// wiring it to a token-checked updateOwnerSettings is the next step.
export function SettingsSheet({ open, onOpenChange, board }) {
  const b = board.business;
  const [form, setForm] = useState({
    tone_notes: b.tone_notes,
    guy_voice: "friendly_ny",
    preferred_channel: b.preferred_channel,
    checkin_cadence: "weekly",
    quiet_start: "20:00",
    quiet_end: "07:00",
    consent_to_publish: b.consent_to_publish,
    weekly_recheck: true,
    site_mode: b.site_mode,
  });
  const [saved, setSaved] = useState(false);
  const set = (key) => (value) => {
    setSaved(false);
    setForm((f) => ({ ...f, [key]: value }));
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="font-heading text-2xl font-extrabold">Your guy</SheetTitle>
        </SheetHeader>
        <div className="mt-4 space-y-5">
          <Section title="Who he is">
            <div className="flex items-center gap-4">
              <Plush name="guy" className="h-24 w-24" />
              <ul className="space-y-1 text-sm">
                <li>• Talks like a mate, not a salesman</li>
                <li>• Never promises rankings</li>
                <li>• Never makes things up</li>
              </ul>
            </div>
            <label className="block text-sm font-semibold">
              How he talks about you
              <textarea
                value={form.tone_notes}
                onChange={(e) => set("tone_notes")(e.target.value)}
                placeholder="e.g. Old-school, family firm, no hard sell"
                className="mt-1 w-full rounded-xl border border-input bg-card p-3 text-sm font-normal"
                rows={3}
              />
            </label>
            <p className="text-sm font-semibold">Voice</p>
            <Choice options={VOICES} value={form.guy_voice} onChange={set("guy_voice")} />
          </Section>

          <Section title="How he reaches you">
            <Choice options={CHANNELS} value={form.preferred_channel} onChange={set("preferred_channel")} />
            <p className="text-sm font-semibold">Check-ins</p>
            <Choice options={CADENCE} value={form.checkin_cadence} onChange={set("checkin_cadence")} />
            <div className="flex items-center gap-3 text-sm">
              <span className="font-semibold">Quiet hours</span>
              <input type="time" value={form.quiet_start} onChange={(e) => set("quiet_start")(e.target.value)} className="rounded-lg border border-input bg-card px-2 py-1" />
              <span>to</span>
              <input type="time" value={form.quiet_end} onChange={(e) => set("quiet_end")(e.target.value)} className="rounded-lg border border-input bg-card px-2 py-1" />
            </div>
            <p className="text-xs text-muted-foreground">
              Texts {b.sms_consent ? "on" : "off"}. Text STOP any time to pause.
            </p>
          </Section>

          <Section title="What he can do without asking">
            <label className="flex items-center justify-between gap-3 text-sm">
              <span>
                <span className="font-semibold">Publish pages for me</span>
                {!form.consent_to_publish && <span className="block text-xs text-muted-foreground">Your guy will text you a preview first.</span>}
              </span>
              <Switch
                checked={form.consent_to_publish}
                onCheckedChange={(on) => {
                  if (on && !window.confirm("Let your guy publish pages for you without asking first?")) return;
                  set("consent_to_publish")(on);
                }}
              />
            </label>
            <label className="flex items-center justify-between gap-3 text-sm">
              <span className="font-semibold">Re-check ChatGPT every week</span>
              <Switch checked={form.weekly_recheck} onCheckedChange={set("weekly_recheck")} />
            </label>
          </Section>

          <Section title="Your web home">
            <Choice options={SITE} value={form.site_mode} onChange={set("site_mode")} />
            <p className="text-sm text-muted-foreground">
              Address: {b.custom_domain || board.site_url} · {b.domain_status === "live" ? "own domain live" : b.domain_status === "pending_dns" ? "waiting on DNS" : "our address"}
            </p>
          </Section>

          <div className="space-y-2 pb-6">
            <button type="button" onClick={() => setSaved(true)} className="guy-btn h-12 w-full bg-primary text-white">
              {saved ? "Saved ✓" : "Save"}
            </button>
            <p className="text-center text-xs text-muted-foreground">Or just text your guy and he'll change it.</p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
