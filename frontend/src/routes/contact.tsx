import { pageHead } from "@/lib/seo";
import { useState, type ComponentType, type FormEvent, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Globe,
  Headphones,
  Mail,
  MessageSquare,
  Phone,
  Rocket,
  Send,
  User,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AmbientGlow, ctaBtn, panel } from "@/components/site/primitives";
import { HeroButton, PageHero, WhatsAppLink, type Stat } from "@/components/site/blocks";
import { CountUp, Reveal, ToneIcon, toneStyle, type Tone } from "@/components/site/motion";
import { describedBy, fieldClass, FormField } from "@/components/site/FormField";
import { useServices, useSite } from "@/hooks/use-site";
import {
  BUDGETS,
  CONTACT_PREFERENCES,
  contactEnquirySchema,
  fieldErrors,
  TIMELINES,
} from "@backend/enquiry-schema";
import { submitEnquiry } from "@backend/enquiries.functions";
import { useStats } from "@/hooks/use-stats";
import { img } from "@/lib/images";
import { ContactVisual } from "@/components/site/visuals";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): { service?: string } =>
    typeof search["service"] === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(search["service"])
      ? { service: search["service"] }
      : {},
  head: () => ({
    ...pageHead(
      "/contact",
      "Contact Us \u2014 Request a Quote | Systivora Systems",
      "Discuss your website, online store, design or SEO project with Systivora Systems. Request a quote by form, email or WhatsApp, wherever you are.",
    ),
    links: [
      ...pageHead(
        "/contact",
        "Contact Us \u2014 Request a Quote | Systivora Systems",
        "Discuss your website, online store, design or SEO project with Systivora Systems. Request a quote by form, email or WhatsApp, wherever you are.",
      ).links,
      { rel: "preload", as: "image", href: img.contactHero, fetchPriority: "high" },
    ],
  }),
  component: Contact,
});

type IconT = ComponentType<{ className?: string }>;

function PanelTitle({ icon, tone, children }: { icon: IconT; tone: Tone; children: string }) {
  return (
    <div className="group inline-flex items-center gap-3 rounded-full border border-primary/50 bg-gradient-button py-1 pl-1 pr-5 shadow-button">
      <ToneIcon icon={icon} tone={tone} size="sm" className="rounded-full" />
      <h2 className="text-lg font-semibold text-primary-foreground">{children}</h2>
    </div>
  );
}

const NONE = "__none";
type FormState = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  service: string;
  budget: string;
  timeline: string;
  contactPreference: string;
  message: string;
  consent: boolean;
};

function Contact() {
  const stats = useStats();
  const services = useServices();
  const { company, socialLinks: socials, whatsappHref, telHref, emailHref } = useSite();
  const { service: preselected } = Route.useSearch();
  const initial = (): FormState => ({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    consent: false,
    service: services.find((s) => s.slug === preselected)?.title ?? "",
    budget: "",
    timeline: "",
    contactPreference: "",
  });
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const send = useServerFn(submitEnquiry);

  const set =
    <K extends keyof FormState>(k: K) =>
    (v: FormState[K]) => {
      setForm((f) => ({ ...f, [k]: v }));
      if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
    };

  const info: {
    title: string;
    value: string;
    note: string;
    icon: IconT;
    tone: Tone;
    href: string;
    external?: boolean;
  }[] = [
    {
      title: "Phone Number",
      value: company.phone,
      note: company.businessHours,
      icon: Phone,
      tone: "violet",
      href: telHref,
    },
    {
      title: "Email Address",
      value: company.email,
      note: `We aim to reply within ${stats.replyTime}`,
      icon: Mail,
      tone: "sky",
      href: emailHref,
    },
    {
      title: "We Work Worldwide",
      value: company.reach,
      note: company.reachNote,
      icon: Globe,
      tone: "emerald",
      href: emailHref,
    },
    {
      title: "WhatsApp",
      value: company.phone,
      note: "Message us any time",
      icon: FaWhatsapp,
      tone: "emerald",
      href: whatsappHref,
      external: true,
    },
  ];
  const heroStats: Stat[] = [
    { value: stats.projects, label: "Projects", icon: Rocket, tone: "amber" },
    { value: stats.replyTime, label: "Reply Time", icon: Clock, tone: "cyan" },
    { value: stats.support, label: "Support", icon: Headphones, tone: "violet" },
  ];
  const reachStats: Stat[] = [
    { value: stats.support, label: "Support", icon: Headphones, tone: "violet" },
    { value: stats.replyTime, label: "Reply Time", icon: Clock, tone: "cyan" },
    { value: "100%", label: "Remote Team", icon: Globe, tone: "emerald" },
  ];

  const mailtoHref = () => {
    const body = `Name: ${form.name}\nEmail: ${form.email}\nService: ${form.service || "Not specified"}\n\n${form.message}`;
    return `mailto:${company.email}?subject=${encodeURIComponent(form.subject || "Project enquiry")}&body=${encodeURIComponent(body)}`;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setFailed(null);
    const parsed = contactEnquirySchema.safeParse({
      kind: "contact",
      ...form,
      consent: form.consent || undefined,
      website: honeypot,
    });
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      const first = Object.keys(errs)[0];
      if (first) document.getElementById(`contact-${first}`)?.focus();
      return;
    }
    setSending(true);
    try {
      await send({ data: parsed.data });
      setSent(true);
      setForm(initial());
      setErrors({});
    } catch (err) {
      const message =
        err instanceof Error && err.message.length < 200
          ? err.message
          : "We couldn't send your message.";
      setFailed(message);
      toast.error(message);
    } finally {
      setSending(false);
    }
  };

  const err = (k: keyof FormState) => errors[k] || undefined;
  const inputProps = (k: keyof FormState, hint?: string) => ({
    id: `contact-${k}`,
    "aria-invalid": !!err(k),
    "aria-describedby": describedBy(`contact-${k}`, err(k), hint),
  });

  return (
    <div className="relative">
      <AmbientGlow />
      <PageHero
        crumb="Contact Us"
        eyebrow="Contact Us"
        eyebrowIcon={Mail}
        title={
          <>
            Tell Us About <br />
            <span className="text-gradient-flow">Your Project</span>
          </>
        }
        text="Share what you'd like to build and we'll reply with questions or a written proposal. Prefer to chat? Message us on WhatsApp."
        visual={<ContactVisual />}
        stats={heroStats}
      >
        <HeroButton to="/portfolio">View Our Work</HeroButton>
        <WhatsAppLink />
      </PageHero>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 pb-6 md:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
          <div className="flex flex-col gap-6">
            <Reveal className={panel}>
              <PanelTitle icon={Headphones} tone="violet">
                Our Contact Information
              </PanelTitle>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {info.map((i, k) => (
                  <Reveal key={i.title} delay={k * 80}>
                    <a
                      href={i.href}
                      {...(i.external ? { target: "_blank", rel: "noreferrer" } : {})}
                      style={toneStyle(i.tone)}
                      className="glass card-pop group flex h-full items-center gap-3 rounded-2xl p-3.5"
                    >
                      <ToneIcon
                        icon={i.icon}
                        tone={i.tone}
                        size="sm"
                        className="shrink-0 rounded-full"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{i.title}</span>
                        <span className="block text-[0.8rem] font-semibold text-cyan [overflow-wrap:anywhere]">
                          {i.value.replace("@", "@\u200b")}
                        </span>
                        <span className="block text-xs text-muted-foreground">{i.note}</span>
                      </span>
                    </a>
                  </Reveal>
                ))}
              </div>
            </Reveal>

            <Reveal
              delay={100}
              className={cn(panel, "card-pop flex flex-wrap items-center justify-between gap-6")}
            >
              <div>
                <h2 className="text-2xl font-bold">Follow Us</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Stay connected with us on social media.
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={s.label}
                      style={toneStyle(s.tone)}
                      className="glass tone-fill inline-flex size-11 items-center justify-center rounded-full text-foreground"
                    >
                      <s.icon className="size-5" />
                    </a>
                  ))}
                </div>
              </div>
              <p className="font-script -rotate-6 text-4xl leading-tight text-gradient">
                Let's Grow
                <br />
                Together
              </p>
            </Reveal>
          </div>

          <Reveal delay={150} className={panel}>
            {sent ? (
              <div
                className="flex h-full flex-col items-center justify-center py-10 text-center"
                role="status"
              >
                <ToneIcon icon={CheckCircle2} tone="emerald" size="lg" />
                <h2 className="mt-5 text-2xl font-bold">Thanks — your message is with us</h2>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  We aim to reply within {stats.replyTime}. If it's urgent, message us on WhatsApp.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Button variant="glass" size="lg" onClick={() => setSent(false)}>
                    Send another message
                  </Button>
                  <WhatsAppLink />
                </div>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate aria-describedby="contact-required-note">
                {/* Honeypot: hidden from people, bots fill it in. */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="absolute -left-[9999px] h-0 w-0 opacity-0"
                />
                <PanelTitle icon={Send} tone="cyan">
                  Request a Quote
                </PanelTitle>
                <p id="contact-required-note" className="mt-4 text-sm text-muted-foreground">
                  Fields marked <span className="text-cyan">*</span> are required. The more you tell
                  us, the better our first reply.
                </p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <FormField
                    id="contact-name"
                    label="Your name"
                    required
                    error={err("name")}
                    icon={User}
                  >
                    <Input
                      {...inputProps("name")}
                      autoComplete="name"
                      maxLength={100}
                      value={form.name}
                      onChange={(e) => set("name")(e.target.value)}
                      className={fieldClass(true, !!err("name"))}
                    />
                  </FormField>
                  <FormField
                    id="contact-email"
                    label="Email"
                    required
                    error={err("email")}
                    icon={Mail}
                  >
                    <Input
                      {...inputProps("email")}
                      type="email"
                      autoComplete="email"
                      maxLength={255}
                      value={form.email}
                      onChange={(e) => set("email")(e.target.value)}
                      className={fieldClass(true, !!err("email"))}
                    />
                  </FormField>
                  <FormField
                    id="contact-phone"
                    label="Phone / WhatsApp"
                    error={err("phone")}
                    icon={Phone}
                  >
                    <Input
                      {...inputProps("phone")}
                      type="tel"
                      autoComplete="tel"
                      maxLength={30}
                      value={form.phone}
                      onChange={(e) => set("phone")(e.target.value)}
                      className={fieldClass(true, !!err("phone"))}
                    />
                  </FormField>
                  <FormField
                    id="contact-contactPreference"
                    label="How should we reply?"
                    error={err("contactPreference")}
                  >
                    <ChoiceSelect
                      id="contact-contactPreference"
                      value={form.contactPreference}
                      onChange={set("contactPreference")}
                      options={CONTACT_PREFERENCES}
                      placeholder="No preference"
                    />
                  </FormField>
                  <FormField id="contact-service" label="Service" error={err("service")}>
                    <ChoiceSelect
                      id="contact-service"
                      value={form.service}
                      onChange={set("service")}
                      options={services.map((s) => s.title)}
                      placeholder="Not sure yet"
                    />
                  </FormField>
                  <FormField id="contact-budget" label="Budget range" error={err("budget")}>
                    <ChoiceSelect
                      id="contact-budget"
                      value={form.budget}
                      onChange={set("budget")}
                      options={BUDGETS}
                      placeholder="Prefer not to say"
                    />
                  </FormField>
                  <FormField id="contact-timeline" label="Target timeline" error={err("timeline")}>
                    <ChoiceSelect
                      id="contact-timeline"
                      value={form.timeline}
                      onChange={set("timeline")}
                      options={TIMELINES}
                      placeholder="Not decided"
                    />
                  </FormField>
                  <FormField id="contact-subject" label="Subject" error={err("subject")}>
                    <Input
                      {...inputProps("subject")}
                      maxLength={150}
                      value={form.subject}
                      onChange={(e) => set("subject")(e.target.value)}
                      className={fieldClass(false, !!err("subject"))}
                    />
                  </FormField>
                  <FormField
                    id="contact-message"
                    label="Project summary"
                    required
                    error={err("message")}
                    hint="What do you need, who is it for, and any links or examples."
                    icon={MessageSquare}
                    className="sm:col-span-2"
                  >
                    <Textarea
                      {...inputProps("message", "hint")}
                      rows={6}
                      maxLength={5000}
                      value={form.message}
                      onChange={(e) => set("message")(e.target.value)}
                      className={cn(fieldClass(true, !!err("message")), "h-auto pt-3")}
                    />
                  </FormField>
                </div>

                <div className="mt-5 flex items-start gap-3">
                  <Checkbox
                    id="contact-consent"
                    checked={form.consent}
                    onCheckedChange={(v) => set("consent")(v === true)}
                    aria-invalid={!!err("consent")}
                    aria-describedby={err("consent") ? "contact-consent-error" : undefined}
                    className="mt-0.5"
                  />
                  <div>
                    <label htmlFor="contact-consent" className="text-sm text-muted-foreground">
                      I agree that Systivora Systems may store the details in this form to reply to
                      my enquiry.{" "}
                      <span className="text-cyan" aria-hidden>
                        *
                      </span>
                    </label>
                    {err("consent") && (
                      <p
                        id="contact-consent-error"
                        role="alert"
                        className="mt-1 text-xs font-medium text-destructive"
                      >
                        {err("consent")}
                      </p>
                    )}
                  </div>
                </div>

                {failed && (
                  <div
                    role="alert"
                    className="mt-5 rounded-xl border border-destructive/60 bg-destructive/10 p-4 text-sm"
                  >
                    <p className="font-semibold">{failed}</p>
                    <p className="mt-1 text-muted-foreground">
                      You can also{" "}
                      <a href={mailtoHref()} className="font-semibold text-cyan underline">
                        send it by email
                      </a>{" "}
                      or{" "}
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-cyan underline"
                      >
                        message us on WhatsApp
                      </a>
                      .
                    </p>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="hero"
                  size="xl"
                  disabled={sending}
                  className={cn(ctaBtn, "group mt-6 w-full")}
                >
                  <Send /> {sending ? "Sending..." : "Send Enquiry"}{" "}
                  <ArrowRight className="transition-transform group-hover:translate-x-1" />
                </Button>
              </form>
            )}
          </Reveal>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Reveal className="glass card-pop group relative overflow-hidden rounded-[2rem]">
            <img
              src={img.worldMap}
              alt="World map with glowing links between countries"
              className="h-full min-h-64 w-full object-cover transition-transform duration-[1500ms] group-hover:scale-110"
              width={1280}
              height={640}
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-6">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/50 bg-background/60 px-3 py-1 text-xs font-semibold backdrop-blur">
                  <span className="relative flex size-2">
                    <span className="absolute inset-0 animate-ping rounded-full bg-success" />
                    <span className="relative size-2 rounded-full bg-success" />
                  </span>
                  Remote-first agency
                </span>
                <h2 className="mt-3 text-2xl font-bold md:text-3xl">
                  Serving Clients <span className="text-gradient">Worldwide</span>
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  No walk-in office — we work online with businesses in every time zone.
                </p>
              </div>
              <dl className="flex gap-2">
                {reachStats.map((s) => (
                  <div
                    key={s.label}
                    style={toneStyle(s.tone)}
                    className="glass rounded-2xl px-3 py-2 text-center"
                  >
                    <dd className="font-display text-lg font-bold">
                      <CountUp value={s.value} />
                    </dd>
                    <dt className="text-[0.65rem] text-muted-foreground">{s.label}</dt>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>

          <Reveal
            delay={120}
            className={cn(panel, "card-pop flex flex-col items-center justify-center text-center")}
          >
            <span className="icon-float">
              <ToneIcon icon={Rocket} tone="rose" size="lg" />
            </span>
            <h2 className="mt-4 text-2xl font-bold">Looking for a Product Demo?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Book a demo of our upcoming ERP or Solar system.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button asChild variant="hero" size="lg" className={ctaBtn}>
                <Link to="/products" data-track="demo" data-track-product="any">
                  Book a Demo <ArrowRight />
                </Link>
              </Button>
              <Button
                asChild
                variant="glass"
                size="lg"
                className="hover:-translate-y-0.5 hover:shadow-glow"
              >
                <a href={telHref}>
                  <Phone /> Call Now
                </a>
              </Button>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}

function ChoiceSelect({
  id,
  value,
  onChange,
  options,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  placeholder: string;
}): ReactNode {
  return (
    <Select value={value || NONE} onValueChange={(v) => onChange(v === NONE ? "" : v)}>
      <SelectTrigger id={id} className={cn(fieldClass(false, false), "w-full")}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE}>{placeholder}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
