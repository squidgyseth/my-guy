import { useEffect, useState } from "react";
import { Globe, MessageSquare, Sparkles, UserRound, Zap } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const TONES = ["Warm & plain-spoken", "Direct, no fluff", "Cheerful", "Dry & deadpan"];
const VOICES = ["Texts like a person", "Radio host", "Clipboard professional"];
const CHANNELS = ["SMS", "WhatsApp", "Call"];
const CHECKINS = ["Every morning at 7", "Daily at 5pm", "Weekly on Monday", "Only when something ships"];

const FIELD = "rounded-xl border-line bg-card text-[13px] text-ink";
const LABEL = "eyebrow-sm text-sidewalk";

function Section({ Icon, title, children }) {
  return (
    <section className="rounded-[20px] border border-line bg-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-ink/[0.06] text-ink">
          <Icon className="h-4 w-4" strokeWidth={2.2} />
        </span>
        <h3 className="text-[15px] font-semibold tracking-[-0.03em] text-ink">{title}</h3>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Row({ title, hint, children }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[13px] font-semibold tracking-[-0.01em] text-ink">{title}</p>
        {hint && <p className="mt-0.5 text-[11px] leading-tight text-sidewalk">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

export default function SettingsSheet({ open, onOpenChange, settings, onSave }) {
  const [form, setForm] = useState(settings);

  useEffect(() => {
    if (open) setForm(settings);
  }, [open, settings]);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto bg-paper p-0 sm:max-w-[460px]">
        <SheetHeader className="sticky top-0 z-10 border-b border-line bg-paper/95 px-5 py-4 backdrop-blur">
          <SheetTitle className="text-xl font-bold tracking-[-0.03em] text-ink">Your guy's settings</SheetTitle>
          <SheetDescription className="text-[12.5px] text-sidewalk">
            Who he is, how he reaches you, and what he's allowed to do on his own.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-3 px-5 py-4">
          <Section Icon={UserRound} title="Who he is">
            <div className="space-y-1.5">
              <Label htmlFor="persona" className={LABEL}>
                Persona
              </Label>
              <Textarea
                id="persona"
                rows={3}
                value={form.persona}
                onChange={(event) => set("persona", event.target.value)}
                className={`resize-none ${FIELD}`}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className={LABEL}>Tone</Label>
                <Select value={form.tone} onValueChange={(value) => set("tone", value)}>
                  <SelectTrigger className={FIELD}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TONES.map((tone) => (
                      <SelectItem key={tone} value={tone}>
                        {tone}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className={LABEL}>Voice</Label>
                <Select value={form.voice} onValueChange={(value) => set("voice", value)}>
                  <SelectTrigger className={FIELD}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VOICES.map((voice) => (
                      <SelectItem key={voice} value={voice}>
                        {voice}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Section>

          <Section Icon={MessageSquare} title="How he reaches you">
            <div className="space-y-1.5">
              <Label className={LABEL}>Preferred channel</Label>
              <Select value={form.channel} onValueChange={(value) => set("channel", value)}>
                <SelectTrigger className={FIELD}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CHANNELS.map((channel) => (
                    <SelectItem key={channel} value={channel}>
                      {channel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className={LABEL}>Check-ins</Label>
              <Select value={form.check_ins} onValueChange={(value) => set("check_ins", value)}>
                <SelectTrigger className={FIELD}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CHECKINS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className={LABEL}>Quiet hours</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="time"
                  value={form.quiet_from}
                  onChange={(event) => set("quiet_from", event.target.value)}
                  className={FIELD}
                />
                <span className="text-[12px] font-medium text-sidewalk">to</span>
                <Input
                  type="time"
                  value={form.quiet_to}
                  onChange={(event) => set("quiet_to", event.target.value)}
                  className={FIELD}
                />
              </div>
            </div>
          </Section>

          <Section Icon={Zap} title="What he can do without asking">
            <Row title="Publish new pages" hint="Ship answer pages and fixes straight to your site">
              <Switch checked={form.auto_publish} onCheckedChange={(value) => set("auto_publish", value)} />
            </Row>
            <Row title="Answer reviews" hint="Reply to Google reviews in your voice">
              <Switch
                checked={form.auto_review_replies}
                onCheckedChange={(value) => set("auto_review_replies", value)}
              />
            </Row>
          </Section>

          <Section Icon={Globe} title="Your web home">
            <div className="space-y-1.5">
              <Label htmlFor="web_home" className={LABEL}>
                Domain
              </Label>
              <Input
                id="web_home"
                value={form.web_home}
                onChange={(event) => set("web_home", event.target.value)}
                placeholder="yourbusiness.com"
                className={FIELD}
              />
              <p className="flex items-center gap-1.5 text-[11px] text-sidewalk">
                <Sparkles className="h-3 w-3" /> Your guy publishes here, on your own domain.
              </p>
            </div>
          </Section>
        </div>

        <div className="sticky bottom-0 border-t border-line bg-paper/95 px-5 py-3 backdrop-blur">
          <Button
            onClick={() => onSave(form)}
            className="h-12 w-full rounded-full bg-brand text-[15px] font-semibold text-white hover:bg-[#F03F13]"
          >
            Save his settings
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}