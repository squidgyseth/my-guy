import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { createBusiness } from "@/lib/server-fns";
import { TRADES, normalisePhone } from "@/lib/signup";
import { SignupInput, SignupSelect } from "@/components/signup/SignupInput";
import { ChannelPicker } from "@/components/signup/ChannelPicker";
import { ConsentCheckbox } from "@/components/signup/ConsentCheckbox";

const INITIAL = {
  owner_name: "",
  business_name: "",
  trade: "",
  neighborhood: "",
  city: "",
  phone: "",
  website: "",
  preferred_channel: "sms",
  sms_consent: false,
};

export function SignupForm() {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [failed, setFailed] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const create = useServerFn(createBusiness);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();

    const found = {};
    if (!form.owner_name.trim()) found.owner_name = "Tell us your name.";
    if (!form.business_name.trim()) found.business_name = "What's the business called?";
    if (!form.trade) found.trade = "Pick your trade.";
    if (!form.neighborhood.trim()) found.neighborhood = "Which neighborhood?";
    if (!form.city.trim()) found.city = "Which city?";
    if (!form.phone.trim()) found.phone = "We need a number to reach you.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setFailed("");
    try {
      const created = await create({
        data: {
          owner_name: form.owner_name.trim(),
          business_name: form.business_name.trim(),
          trade: form.trade,
          neighborhood: form.neighborhood.trim(),
          city: form.city.trim(),
          phone: normalisePhone(form.phone),
          website: form.website.trim(),
          preferred_channel: form.preferred_channel,
          sms_consent: form.sms_consent,
        },
      });
      navigate({
        to: "/status/$businessId",
        params: { businessId: created.id },
        search: { k: created.status_token },
      });
    } catch (error) {
      setFailed("That didn't go through. Give it another go in a moment.");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-[1.25rem] border border-border bg-card p-5 sm:p-6">
      <div className="space-y-4">
        <SignupInput
          label="Your name"
          value={form.owner_name}
          onChange={set("owner_name")}
          error={errors.owner_name}
          placeholder="Mick"
          autoComplete="name"
        />
        <SignupInput
          label="Business name"
          value={form.business_name}
          onChange={set("business_name")}
          error={errors.business_name}
          placeholder="Mick's Plumbing"
          autoComplete="organization"
        />
        <SignupSelect label="Trade" value={form.trade} onChange={set("trade")} error={errors.trade}>
          <option value="">Pick your trade</option>
          {TRADES.map((trade) => (
            <option key={trade.value} value={trade.value}>
              {trade.label}
            </option>
          ))}
        </SignupSelect>
        <div className="grid gap-4 sm:grid-cols-2">
          <SignupInput
            label="Neighborhood"
            value={form.neighborhood}
            onChange={set("neighborhood")}
            error={errors.neighborhood}
            placeholder="East Village"
          />
          <SignupInput
            label="City"
            value={form.city}
            onChange={set("city")}
            error={errors.city}
            placeholder="New York"
            autoComplete="address-level2"
          />
        </div>
        <SignupInput
          label="Mobile number"
          type="tel"
          inputMode="tel"
          value={form.phone}
          onChange={set("phone")}
          error={errors.phone}
          placeholder="+1 917 555 0123"
          autoComplete="tel"
        />
        <ConsentCheckbox
          checked={form.sms_consent}
          onChange={(checked) => setForm((current) => ({ ...current, sms_consent: checked }))}
        />
        <SignupInput
          label="Website (optional)"
          value={form.website}
          onChange={set("website")}
          placeholder="micksplumbing.com"
          inputMode="url"
        />
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            How should your guy reach you?
          </p>
          <div className="mt-2">
            <ChannelPicker
              value={form.preferred_channel}
              onChange={(channel) => setForm((current) => ({ ...current, preferred_channel: channel }))}
            />
          </div>
        </div>
      </div>

      {failed && (
        <p className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{failed}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="guy-btn mt-6 w-full bg-primary text-primary-foreground disabled:opacity-60"
      >
        {submitting ? "Getting your guy…" : "Get my guy"}
      </button>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        No app to download. No password to remember.
      </p>
    </form>
  );
}