import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { Header, Footer } from "@/components/site-chrome";
import { FloatingActions } from "@/components/floating-actions";
import { PageTransition, RevealSection } from "@/components/page-transition";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { Send, CheckCircle2, Shield, Banknote, FileCheck, Clock, ShieldCheck } from "lucide-react";
import { OtpVerificationModal } from "@/components/otp-verification-modal";

export const Route = createFileRoute("/sell-your-car")({
  component: SellPage,
  head: () => ({
    meta: [
      { title: "Sell Your Car — SHYN RIDE" },
      {
        name: "description",
        content:
          "Sell your pre-owned luxury car in Bangalore. Free home inspection, transparent quote, same-day payment.",
      },
      { property: "og:title", content: "Sell Your Car — SHYN RIDE" },
      { property: "og:url", content: "/sell-your-car" },
    ],
    links: [{ rel: "canonical", href: "/sell-your-car" }],
  }),
});

function SellPage() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    make: "",
    model: "",
    year: "",
    km: "",
    message: "",
  });
  const [honeypot, setHoneypot] = useState("");
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitEnquiry = useMutation(api.enquiries.submit);
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  const handlePreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (honeypot) return;

    if (!form.name.trim() || !form.phone.trim() || !form.make.trim() || !form.model.trim()) {
      setError("Please fill in your contact details and car information.");
      return;
    }

    const cleanPhone = form.phone.replace(/\D/g, "");
    if (cleanPhone.length !== 10 || !/^[6-9]/.test(cleanPhone)) {
      setError("Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.");
      return;
    }

    if (/^(\d)\1{9}$/.test(cleanPhone)) {
      setError("Please enter a valid mobile number.");
      return;
    }

    if (!form.email || form.email.trim() === "") {
      setError("Please enter your email address to receive your verification OTP code.");
      return;
    }

    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setShowOtpModal(true);
  };

  const handleFinalSubmit = async () => {
    setShowOtpModal(false);
    setError(null);
    setSending(true);
    try {
      await submitEnquiry({
        type: "sell_request",
        name: form.name,
        phone: form.phone,
        email: form.email || undefined,
        message: form.message || undefined,
        source: "sell_car_form",
        car_details: {
          make: form.make,
          model: form.model,
          year: form.year,
          km: form.km,
        },
      });
      setDone(true);
    } catch (err: any) {
      setError(err?.message ?? "Something went wrong");
    } finally {
      setSending(false);
    }
  };

  const benefits = [
    { icon: Shield, title: "Free Inspection", desc: "At your home or office, on your schedule." },
    {
      icon: Banknote,
      title: "Same-Day Payment",
      desc: "Once you accept, money hits your account the same day.",
    },
    {
      icon: FileCheck,
      title: "Paperwork Handled",
      desc: "RC transfer, insurance, NOC — we do it all.",
    },
    {
      icon: Clock,
      title: "Quick Turnaround",
      desc: "From quote to closure in as little as 48 hours.",
    },
  ];

  return (
    <PageTransition>
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        <main className="mx-auto max-w-6xl px-6 py-20">
          <div ref={ref} className={`sr-hidden ${isVisible ? "sr-visible" : ""}`}>
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-ui">
              Sell or Trade-In
            </div>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl md:text-6xl font-semibold">
              A fair valuation, without the theatre
            </h1>
            <p className="mt-4 max-w-xl text-sm sm:text-base text-text-secondary">
              Share your vehicle details below. Our acquisition team will reach out within one
              business day with a transparent market offer.
            </p>
          </div>

          {/* Benefits strip */}
          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 items-stretch">
            {benefits.map((b, i) => (
              <RevealSection key={b.title} direction="scale" delay={i * 80} className="h-full">
                <div className="flex h-full flex-col rounded-xl border border-border bg-surface p-5 transition-colors hover:border-gold-ui/60">
                  <b.icon className="h-5 w-5 text-gold-ui" />
                  <div className="mt-3 font-display text-lg font-semibold text-foreground">
                    {b.title}
                  </div>
                  <div className="mt-1.5 text-xs text-text-secondary leading-relaxed">{b.desc}</div>
                </div>
              </RevealSection>
            ))}
          </div>

          <RevealSection delay={300}>
            <div className="mt-16 overflow-hidden rounded-2xl border border-gold-ui/30 bg-gold-ui/5 p-8 md:p-12 relative flex flex-col md:flex-row items-center gap-8 justify-between">
              <div className="flex-1">
                <div className="inline-flex items-center gap-2 rounded-full bg-gold-ui/10 px-3 py-1 mb-4 border border-gold-ui/20">
                  <div className="h-2 w-2 rounded-full bg-gold-ui animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-widest text-gold-ui">
                    New
                  </span>
                </div>
                <h2 className="font-display text-3xl md:text-4xl">
                  The SHYN RIDE <span className="text-gradient-gold">Exchange Program.</span>
                </h2>
                <p className="mt-4 text-base text-muted-foreground/80 max-w-lg leading-relaxed">
                  Looking to upgrade? Trade in your current car and seamlessly apply its value
                  toward your new SHYN RIDE purchase. We offer the best exchange bonus in Bangalore.
                </p>
                <div className="mt-6 flex flex-col sm:flex-row gap-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-gold-ui" /> One unified process
                  </div>
                  <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-gold-ui" /> Save on taxes
                  </div>
                </div>
              </div>
            </div>
          </RevealSection>

          {done ? (
            <div className="mt-20 rounded-2xl border border-champagne/20 bg-card/30 p-12 text-center animate-fade-in-scale max-w-2xl mx-auto">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-champagne/10">
                <CheckCircle2 className="h-10 w-10 text-champagne" />
              </div>
              <div className="mt-6 font-display text-3xl">Thank you.</div>
              <p className="mt-4 max-w-md mx-auto text-muted-foreground/70">
                We've received your details for the {form.year} {form.make} {form.model} and will be
                in touch shortly to schedule an inspection.
              </p>
            </div>
          ) : (
            <RevealSection delay={200}>
              <form
                className="mt-16 rounded-2xl border border-border/20 bg-card/10 p-8 md:p-12"
                onSubmit={handlePreSubmit}
              >
                <input
                  type="text"
                  name="b_website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />
                <div className="text-[11px] font-bold uppercase tracking-[0.35em] text-champagne">
                  Your details
                </div>
                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
                  <Field
                    label="Name *"
                    value={form.name}
                    onChange={(v) => setForm({ ...form, name: v })}
                    required
                  />
                  <Field
                    label="Phone *"
                    value={form.phone}
                    onChange={(v) => setForm({ ...form, phone: v })}
                    inputMode="tel"
                    required
                  />
                  <Field
                    label="Email *"
                    type="email"
                    value={form.email}
                    onChange={(v) => setForm({ ...form, email: v })}
                    inputMode="email"
                    required
                  />
                </div>

                <div className="mt-10 hair" />

                <div className="mt-8 text-[11px] font-bold uppercase tracking-[0.35em] text-champagne">
                  Your car
                </div>
                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                  <Field
                    label="Make (e.g. Mercedes-Benz)"
                    value={form.make}
                    onChange={(v) => setForm({ ...form, make: v })}
                    required
                  />
                  <Field
                    label="Model (e.g. E-Class)"
                    value={form.model}
                    onChange={(v) => setForm({ ...form, model: v })}
                    required
                  />
                  <Field
                    label="Year"
                    value={form.year}
                    onChange={(v) => setForm({ ...form, year: v })}
                    inputMode="numeric"
                    required
                  />
                  <Field
                    label="Approximate km driven"
                    value={form.km}
                    onChange={(v) => setForm({ ...form, km: v })}
                    inputMode="numeric"
                    required
                  />
                </div>
                <div className="mt-5">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60">
                    Anything else we should know (optional)
                  </label>
                  <textarea
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="mt-2 w-full rounded-xl border border-border/30 bg-card/30 px-4 py-3 text-sm text-foreground transition-all duration-300 focus:border-champagne/40 focus:outline-none focus:shadow-lg focus:shadow-champagne/5 resize-none"
                    placeholder="Service history, modifications, specific concerns…"
                  />
                </div>
                {error && (
                  <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive">
                    {error}
                  </div>
                )}
                <div className="mt-8">
                  <button
                    type="submit"
                    disabled={sending}
                    className="flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-lg bg-gold-ui px-8 py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed min-h-[48px]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {sending ? "Sending…" : "Verify OTP & Request Quote"}
                  </button>
                </div>
              </form>
            </RevealSection>
          )}
        </main>
        <Footer />
        <FloatingActions />
        <OtpVerificationModal
          isOpen={showOtpModal}
          onClose={() => setShowOtpModal(false)}
          contact={form.phone}
          contactType="phone"
          email={form.email}
          onVerified={handleFinalSubmit}
          title="Verify Contact Information"
        />
      </div>
    </PageTransition>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
  inputMode,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  inputMode?: "tel" | "email" | "text" | "numeric";
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
        {label}
      </label>
      <input
        type={type}
        inputMode={inputMode}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-lg border border-border bg-background px-4 py-3 text-base sm:text-sm text-foreground focus:border-gold-ui focus:outline-none"
      />
    </div>
  );
}
