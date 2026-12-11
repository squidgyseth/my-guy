import { ChipList, Field, Panel, Pre } from "@/components/admin/Panel";
import { PhoneEditor } from "@/components/admin/PhoneEditor";
import { ContactPhonesEditor } from "@/components/admin/ContactPhonesEditor";
import { tradeLabel } from "@/lib/signup";

export function ProfileTab({ business }) {
  return (
    <div className="space-y-5">
      <Panel title="Profile" subtitle="What our team and our guy know about them.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Owner">{business.owner_name}</Field>
          <Field label="Trade">{tradeLabel(business.trade)}</Field>
          <Field label="Address">{business.address}</Field>
          <Field label="Neighborhood">{business.neighborhood}</Field>
          <Field label="City">{business.city}</Field>
          <Field label="Phone"><PhoneEditor business={business} /></Field>
          <Field label="Contact numbers"><ContactPhonesEditor business={business} /></Field>
          <Field label="Website">
            {business.website ? (
              <a href={business.website} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                {business.website}
              </a>
            ) : (
              <span className="text-muted-foreground">No website found</span>
            )}
          </Field>
          <Field label="Preferred channel"><span className="capitalize">{business.preferred_channel || "sms"}</span></Field>
          <Field label="Consent to publish">{business.consent_to_publish ? "Yes" : "Not yet"}</Field>
          <Field label="Slug">{business.slug}</Field>
        </div>
      </Panel>

      <div className="grid gap-5 sm:grid-cols-2">
        <Panel title="Services">
          <ChipList items={business.services} empty="Not captured yet — comes from the call." />
        </Panel>
        <Panel title="Service area">
          <ChipList items={business.service_area} empty="Not captured yet." />
        </Panel>
        <Panel title="Differentiators">
          <ChipList items={business.differentiators} empty="Not captured yet — comes from the call." />
        </Panel>
        <Panel title="Owner quotes">
          {business.owner_quotes?.length ? (
            <ul className="space-y-3">
              {business.owner_quotes.map((quote, i) => (
                <li key={i} className="border-l-2 border-primary pl-3 text-sm italic text-foreground">
                  “{quote}”
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No verbatim quotes yet.</p>
          )}
        </Panel>
        <Panel title="Current news">
          <p className="whitespace-pre-wrap text-sm text-foreground">
            {business.current_news || <span className="text-muted-foreground">Nothing noted.</span>}
          </p>
        </Panel>
        <Panel title="Tone notes">
          <p className="whitespace-pre-wrap text-sm text-foreground">
            {business.tone_notes || <span className="text-muted-foreground">Nothing noted.</span>}
          </p>
        </Panel>
        <Panel title="Proud job" className="sm:col-span-2">
          {business.proud_job && Object.keys(business.proud_job).length > 0 ? (
            <Pre value={business.proud_job} />
          ) : (
            <p className="text-sm text-muted-foreground">Not captured yet.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}