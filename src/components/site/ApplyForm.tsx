import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Clock, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitContactInquiry } from "@/lib/contact.functions";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  website: "",
  message: "",
  terms: false,
  company: "",
};

export function ApplyForm() {
  const submitFn = useServerFn(submitContactInquiry);
  const [form, setForm] = useState(emptyForm);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      toast.error("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast.error("Please enter a valid email.");
      return;
    }
    if (form.website.trim().length < 3) {
      toast.error("Please enter your company website.");
      return;
    }
    if (!form.terms) {
      toast.error("Please accept the Terms of Use.");
      return;
    }

    setSending(true);
    try {
      await submitFn({
        data: {
          name: form.name,
          email: form.email,
          phone: form.phone,
          website: form.website,
          message: form.message,
          terms: true,
          company: form.company,
        },
      });
      setSent(true);
      setForm(emptyForm);
      toast.success("Inquiry sent. We will reply within one business day.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send your inquiry.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="apply" className="py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid items-start gap-8 lg:grid-cols-5">
          <aside className="lg:col-span-2">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card/50 px-3 py-1 text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Get a tailored plan
            </div>
            <h2 className="text-3xl font-semibold leading-tight sm:text-4xl">
              <span className="gradient-text">Get a Custom Integration Plan</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Share a few details and a BoxCharge specialist will get back to you with a tailored
              recommendation for your business.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                { icon: Sparkles, t: "Routing & APM recommendation for your corridors" },
                { icon: ShieldCheck, t: "Compliance-aware onboarding outline" },
                { icon: Clock, t: "Typical response within 1 business day" },
              ].map(({ icon: Icon, t }) => (
                <li key={t} className="flex items-start gap-2.5">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="text-foreground/85">{t}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-muted-foreground">
              Prefer email?{" "}
              <a href="mailto:growth@boxchrge.com" className="text-primary hover:underline">
                growth@boxchrge.com
              </a>
            </p>
          </aside>

          <div className="lg:col-span-3">
            <div className="glass-strong gradient-border overflow-hidden rounded-2xl p-5 sm:p-6">
              {sent ? (
                <div className="py-10 text-center">
                  <h3 className="text-xl font-semibold">Inquiry received</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Thanks. Your details were sent to{" "}
                    <a href="mailto:growth@boxchrge.com" className="text-primary hover:underline">
                      growth@boxchrge.com
                    </a>
                    . A specialist will reply within one business day.
                  </p>
                  <Button className="mt-6" variant="outline" onClick={() => setSent(false)}>
                    Send another inquiry
                  </Button>
                </div>
              ) : (
                <form className="space-y-4" method="post" onSubmit={onSubmit} noValidate>
                  <div className="hidden" aria-hidden="true">
                    <Label htmlFor="company">Company</Label>
                    <Input
                      id="company"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="inquiry-name">Full name *</Label>
                    <Input
                      id="inquiry-name"
                      name="name"
                      required
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="mt-1.5 h-11"
                    />
                  </div>

                  <div>
                    <Label htmlFor="inquiry-email">Email *</Label>
                    <Input
                      id="inquiry-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="mt-1.5 h-11"
                    />
                  </div>

                  <div>
                    <Label htmlFor="inquiry-phone">Phone</Label>
                    <Input
                      id="inquiry-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="mt-1.5 h-11"
                    />
                  </div>

                  <div>
                    <Label htmlFor="inquiry-website">Company website *</Label>
                    <Input
                      id="inquiry-website"
                      name="website"
                      required
                      autoComplete="url"
                      placeholder="https://"
                      value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })}
                      className="mt-1.5 h-11"
                    />
                  </div>

                  <div>
                    <Label htmlFor="inquiry-message">Message</Label>
                    <Textarea
                      id="inquiry-message"
                      name="message"
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="mt-1.5"
                    />
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Checkbox
                      id="inquiry-terms"
                      checked={form.terms}
                      onCheckedChange={(checked) => setForm({ ...form, terms: checked === true })}
                      className="mt-0.5"
                    />
                    <Label htmlFor="inquiry-terms" className="text-sm font-normal leading-snug text-muted-foreground">
                      I accept the{" "}
                      <Link to="/policies/terms" className="text-primary hover:underline">
                        Terms of Use
                      </Link>
                      . *
                    </Label>
                  </div>

                  <Button
                    type="submit"
                    disabled={sending}
                    className="h-11 w-full rounded-xl bg-gradient-to-r from-primary to-electric-glow text-sm font-semibold"
                  >
                    {sending ? "Sending…" : "Talk to a Payment Expert"}
                  </Button>
                </form>
              )}
            </div>
            <p className="mt-3 text-center text-[11px] text-muted-foreground">
              Applications are reviewed based on business profile, jurisdiction, partner availability,
              and compliance requirements.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
