import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CalendarCheck, CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { describedBy, fieldClass, FormField } from "./FormField";
import { ctaBtn } from "./primitives";
import { demoEnquirySchema, fieldErrors, PRODUCTS } from "@backend/enquiry-schema";
import { submitEnquiry } from "@backend/enquiries.functions";
import { useSite } from "@/hooks/use-site";
import { cn } from "@/lib/utils";

type Product = (typeof PRODUCTS)[number];
const empty = {
  name: "",
  email: "",
  phone: "",
  organisation: "",
  message: "",
  preferredDemoTime: "",
  consent: false,
};

/** "Book a Demo" button + form; requests are saved for the team to follow up from the admin inbox. */
export function DemoRequestDialog({ product }: { product: Product }) {
  const send = useServerFn(submitEnquiry);
  const { company, whatsappHref, emailHref } = useSite();
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<Product>(product);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const set = (k: keyof typeof empty) => (v: string | boolean) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };
  const id = (k: string) => `demo-${product.replace(/\s/g, "")}-${k}`;
  const err = (k: string) => errors[k] || undefined;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const parsed = demoEnquirySchema.safeParse({
      kind: "demo",
      product: picked,
      ...form,
      consent: form.consent || undefined,
      website: honeypot,
    });
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      const first = Object.keys(errs)[0];
      if (first) document.getElementById(id(first))?.focus();
      return;
    }
    setSending(true);
    try {
      await send({ data: parsed.data });
      setSent(true);
      setForm(empty);
    } catch (error) {
      toast.error(
        error instanceof Error && error.message.length < 200
          ? error.message
          : "We couldn't send your request. Please try WhatsApp or email.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) {
          setSent(false);
          setErrors({});
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="hero"
          size="lg"
          className={ctaBtn}
          data-track="demo"
          data-track-product={product}
        >
          <CalendarCheck /> Book a Demo
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {sent ? (
          <div className="flex flex-col items-center py-6 text-center" role="status">
            <CheckCircle2 className="size-12 text-success" />
            <DialogTitle className="mt-4 text-xl">Demo request received</DialogTitle>
            <DialogDescription className="mt-2">
              Thanks! We'll contact you to confirm a time. Questions in the meantime?{" "}
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-cyan underline"
              >
                WhatsApp us
              </a>
              .
            </DialogDescription>
            <Button className="mt-6" variant="glass" onClick={() => setOpen(false)}>
              Close
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Book a demo</DialogTitle>
              <DialogDescription>
                {picked} is still in development. Tell us about your organisation and we'll arrange
                a walkthrough of what's ready and what's planned.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={onSubmit} noValidate className="mt-2 grid gap-4">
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
              <FormField id={id("product")} label="Product" required>
                <Select value={picked} onValueChange={(v) => setPicked(v as Product)}>
                  <SelectTrigger
                    id={id("product")}
                    className={cn(fieldClass(false, false), "w-full")}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRODUCTS.map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id={id("name")} label="Your name" required error={err("name")}>
                  <Input
                    id={id("name")}
                    autoComplete="name"
                    maxLength={100}
                    aria-invalid={!!err("name")}
                    aria-describedby={describedBy(id("name"), err("name"))}
                    value={form.name}
                    onChange={(e) => set("name")(e.target.value)}
                    className={fieldClass(false, !!err("name"))}
                  />
                </FormField>
                <FormField
                  id={id("organisation")}
                  label="Organisation"
                  required
                  error={err("organisation")}
                >
                  <Input
                    id={id("organisation")}
                    autoComplete="organization"
                    maxLength={150}
                    aria-invalid={!!err("organisation")}
                    aria-describedby={describedBy(id("organisation"), err("organisation"))}
                    value={form.organisation}
                    onChange={(e) => set("organisation")(e.target.value)}
                    className={fieldClass(false, !!err("organisation"))}
                  />
                </FormField>
                <FormField id={id("email")} label="Email" required error={err("email")}>
                  <Input
                    id={id("email")}
                    type="email"
                    autoComplete="email"
                    maxLength={255}
                    aria-invalid={!!err("email")}
                    aria-describedby={describedBy(id("email"), err("email"))}
                    value={form.email}
                    onChange={(e) => set("email")(e.target.value)}
                    className={fieldClass(false, !!err("email"))}
                  />
                </FormField>
                <FormField id={id("phone")} label="Phone / WhatsApp" error={err("phone")}>
                  <Input
                    id={id("phone")}
                    type="tel"
                    autoComplete="tel"
                    maxLength={30}
                    aria-invalid={!!err("phone")}
                    aria-describedby={describedBy(id("phone"), err("phone"))}
                    value={form.phone}
                    onChange={(e) => set("phone")(e.target.value)}
                    className={fieldClass(false, !!err("phone"))}
                  />
                </FormField>
              </div>
              <FormField
                id={id("preferredDemoTime")}
                label="Preferred demo time"
                hint="For example: weekday mornings, or a date and your time zone."
                error={err("preferredDemoTime")}
              >
                <Input
                  id={id("preferredDemoTime")}
                  maxLength={120}
                  aria-describedby={describedBy(
                    id("preferredDemoTime"),
                    err("preferredDemoTime"),
                    "hint",
                  )}
                  value={form.preferredDemoTime}
                  onChange={(e) => set("preferredDemoTime")(e.target.value)}
                  className={fieldClass(false, !!err("preferredDemoTime"))}
                />
              </FormField>
              <FormField
                id={id("message")}
                label="Your requirements"
                required
                error={err("message")}
              >
                <Textarea
                  id={id("message")}
                  rows={4}
                  maxLength={5000}
                  aria-invalid={!!err("message")}
                  aria-describedby={describedBy(id("message"), err("message"))}
                  value={form.message}
                  onChange={(e) => set("message")(e.target.value)}
                  className={cn(fieldClass(false, !!err("message")), "h-auto pt-3")}
                />
              </FormField>
              <div className="flex items-start gap-3">
                <Checkbox
                  id={id("consent")}
                  checked={form.consent}
                  onCheckedChange={(v) => set("consent")(v === true)}
                  aria-invalid={!!err("consent")}
                  className="mt-0.5"
                />
                <div>
                  <label htmlFor={id("consent")} className="text-sm text-muted-foreground">
                    I agree that Systivora Systems may store these details to arrange the demo.{" "}
                    <span className="text-cyan" aria-hidden>
                      *
                    </span>
                  </label>
                  {err("consent") && (
                    <p role="alert" className="mt-1 text-xs font-medium text-destructive">
                      {err("consent")}
                    </p>
                  )}
                </div>
              </div>
              <Button
                type="submit"
                variant="hero"
                size="lg"
                disabled={sending}
                className={cn(ctaBtn, "w-full")}
              >
                <Send /> {sending ? "Sending..." : "Request Demo"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Prefer email? Write to{" "}
                <a href={emailHref} className="text-cyan underline">
                  {company.email}
                </a>
              </p>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
