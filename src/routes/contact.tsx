import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { Header, Footer } from "@/components/site-chrome";
import { FloatingActions } from "@/components/floating-actions";
import { PageTransition, RevealSection } from "@/components/page-transition";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import {
  MapPin,
  Clock,
  Phone,
  Mail,
  MessageCircle,
  Send,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { OtpVerificationModal } from "@/components/otp-verification-modal";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
  head: () => ({
    meta: [
      { title: "Contact — SHYN RIDE" },
      {
        name: "description",
        content: "Visit our showroom in Bangalore, or send us a note.",
      },
      { property: "og:title", content: "Contact — SHYN RIDE" },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
});

function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
  });
  const [honeypot, setHoneypot] = useState("");
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitEnquiry = useMutation(api.enquiries.submit);
  const settings = useQuery(api.settings.get);
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  const handlePreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (honeypot) return;

    if (!form.name.trim() || !form.phone.trim() || !form.message.trim()) {
      setError("Please fill in your name, mobile number, and message.");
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
        type: "contact",
        name: form.name,
        phone: form.phone,
        email: form.email || undefined,
        message: form.message || undefined,
      });
      setDone(true);
    } catch (err: any) {
      setError(err?.message ?? "Something went wrong");
    } finally {
      setSending(false);
    }
  };

  const phoneDisplay = settings?.phone || "+91 99025 00649";
  const emailDisplay = settings?.email || "shreeram.prakasan23@gmail.com";
  const waDigits = phoneDisplay.replace(/\D/g, "");
  const waIntl = waDigits.length === 10 ? `91${waDigits}` : waDigits;

  const contactInfo = [
    {
      icon: MapPin,
      title: "Showroom",
      lines: settings?.address
        ? settings.address.split("\n")
        : ["Indiranagar, Bangalore", "Karnataka 560038"],
    },
    {
      icon: Clock,
      title: "Hours",
      lines: settings?.workingHours
        ? settings.workingHours.split("\n")
        : ["Mon – Sat: 10:00 AM – 8:00 PM", "Sunday by appointment"],
    },
    {
      icon: Phone,
      title: "Phone",
      lines: [phoneDisplay],
      action: `tel:${phoneDisplay.replace(/\s+/g, "")}`,
    },
    {
      icon: Mail,
      title: "Email",
      lines: [emailDisplay],
      action: `mailto:${emailDisplay}`,
    },
    {
      icon: MessageCircle,
      title: "WhatsApp",
      lines: [phoneDisplay, "Quick enquiries welcome"],
      action: `https://wa.me/${waIntl}?text=Hi%20SHYN%20RIDE%2C%20I%20have%20an%20enquiry`,
    },
  ];

  return (
    <PageTransition>
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        <main className="mx-auto max-w-6xl px-6 py-20">
          <div ref={ref} className={`sr-hidden ${isVisible ? "sr-visible" : ""}`}>
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-ui">
              Contact
            </div>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl md:text-6xl font-semibold">
              Visit our showroom or send a note
            </h1>
            <p className="mt-4 max-w-lg text-sm sm:text-base text-text-secondary">
              Whether you want to inspect a car, arrange a valuation, or talk specifications, we
              would be glad to assist.
            </p>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-16 md:grid-cols-2">
            {/* Contact info */}
            <div className="space-y-6">
              {contactInfo.map((item, i) => (
                <RevealSection key={item.title} direction="left" delay={i * 80}>
                  <div className="flex gap-4 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-gold-ui/60">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gold-ui/12 text-gold-ui">
                      <item.icon className="h-4.5 w-4.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold uppercase tracking-wider text-gold-ui">
                        {item.title}
                      </div>
                      {item.lines.map((line, j) =>
                        item.action ? (
                          <a
                            key={j}
                            href={item.action}
                            target={item.action.startsWith("http") ? "_blank" : undefined}
                            rel={item.action.startsWith("http") ? "noreferrer" : undefined}
                            className="mt-1 block text-sm leading-relaxed text-text-primary hover:text-gold-ui break-all"
                          >
                            {line}
                          </a>
                        ) : (
                          <p key={j} className="mt-1 text-sm leading-relaxed text-text-secondary">
                            {line}
                          </p>
                        ),
                      )}
                    </div>
                  </div>
                </RevealSection>
              ))}

              {/* Map embed */}
              <RevealSection direction="left" delay={250}>
                <div className="mt-6 overflow-hidden rounded-xl border border-border bg-surface">
                  <div className="relative h-64 md:h-72 bg-surface">
                    <iframe
                      title="SHYN RIDE Bangalore showroom map"
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d124415.71963953531!2d77.50293141517521!3d12.97304193551522!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae1670c9b44e6d%3A0xf8dfc3e8517e4fe0!2sBengaluru%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                      className="h-full w-full border-0 dark:grayscale dark:invert dark:opacity-80"
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs">
                    <span className="text-text-secondary">Indiranagar, Bangalore</span>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=Indiranagar+Bangalore+Karnataka"
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-gold-ui hover:underline"
                    >
                      Open in Google Maps
                    </a>
                  </div>
                </div>
              </RevealSection>
            </div>

            {/* Form */}
            <RevealSection direction="right" delay={200}>
              {done ? (
                <div className="rounded-2xl border border-champagne/20 bg-card/30 p-10 text-center animate-fade-in-scale">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-champagne/10">
                    <CheckCircle2 className="h-8 w-8 text-champagne" />
                  </div>
                  <div className="mt-6 font-display text-2xl">Note received.</div>
                  <p className="mt-3 text-sm text-muted-foreground/70">
                    We'll respond within a business day.
                  </p>
                </div>
              ) : (
                <form
                  className="rounded-xl border border-border bg-surface p-6 sm:p-8 space-y-5"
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
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-ui">
                    Send a message
                  </div>
                  <InputField
                    label="Name *"
                    value={form.name}
                    onChange={(v) => setForm({ ...form, name: v })}
                    required
                  />
                  <InputField
                    label="Phone *"
                    value={form.phone}
                    onChange={(v) => setForm({ ...form, phone: v })}
                    required
                  />
                  <InputField
                    label="Email *"
                    type="email"
                    value={form.email}
                    onChange={(v) => setForm({ ...form, email: v })}
                    required
                  />
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                      Message *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="mt-2 w-full rounded-lg border border-border bg-background px-4 py-3 text-base sm:text-sm text-foreground focus:border-gold-ui focus:outline-none resize-none"
                    />
                  </div>
                  {error && (
                    <div
                      role="alert"
                      className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-500"
                    >
                      {error}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={sending}
                    className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-gold-ui px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed min-h-[48px]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {sending ? "Sending…" : "Verify OTP & Send Message"}
                  </button>
                </form>
              )}
            </RevealSection>
          </div>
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

function InputField({
  label,
  value,
  onChange,
  type = "text",
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
        {label}
      </label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-lg border border-border bg-background px-4 py-3 text-base sm:text-sm text-foreground focus:border-gold-ui focus:outline-none"
      />
    </div>
  );
}
