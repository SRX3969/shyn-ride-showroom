import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { Header, Footer } from "@/components/site-chrome";
import { FloatingActions } from "@/components/floating-actions";
import { PageTransition, RevealSection } from "@/components/page-transition";
import { SEO } from "@/components/seo";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { ChevronDown, ArrowRight, HelpCircle } from "lucide-react";

export const Route = createFileRoute("/faqs")({
  component: FaqPage,
  head: () => ({
    meta: [
      { title: "FAQs — SHYN RIDE" },
      {
        name: "description",
        content:
          "Answers about buying and selling pre-owned luxury cars with SHYN RIDE in Bangalore — inspections, finance, RTO paperwork.",
      },
      { property: "og:title", content: "FAQs — SHYN RIDE" },
      { property: "og:url", content: "/faqs" },
    ],
    links: [{ rel: "canonical", href: "/faqs" }],
  }),
});

function FaqPage() {
  const faqs = useQuery(api.faqs.list);
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <PageTransition>
      <div className="min-h-screen bg-background text-foreground">
        <SEO
          title="FAQs — SHYN RIDE"
          description="Answers about buying and selling pre-owned luxury cars with SHYN RIDE in Bangalore — 150-point inspections, finance, and RTO paperwork."
          url="https://shynride.in/faqs"
        />
        <Header />
        <main className="mx-auto max-w-3xl px-5 sm:px-6 py-14 sm:py-20">
          <div ref={ref} className={`sr-hidden ${isVisible ? "sr-visible" : ""}`}>
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-ui">
              FAQs
            </div>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold">
              Common questions
            </h1>
            <p className="mt-3 max-w-lg text-sm sm:text-base text-text-secondary">
              Everything you need to know about buying, selling, and owning a car from SHYN RIDE.
            </p>
          </div>

          {faqs === undefined ? (
            <div className="mt-16 flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-surface">
                <HelpCircle className="h-6 w-6 text-text-tertiary" />
              </div>
              <p className="mt-4 text-sm text-text-secondary animate-pulse">Loading FAQs…</p>
            </div>
          ) : faqs.length === 0 ? (
            <div className="mt-16 rounded-xl border border-border bg-surface p-10 text-center">
              <p className="text-sm text-text-secondary">
                No FAQs published yet. Contact our team directly for any questions.
              </p>
            </div>
          ) : (
            <div className="mt-10 rounded-xl border border-border bg-surface overflow-hidden">
              {faqs.map((f, i) => (
                <FaqItem
                  key={f._id ?? i}
                  q={f.question}
                  a={f.answer}
                  index={i}
                  isLast={i === faqs.length - 1}
                />
              ))}
            </div>
          )}

          {/* Still have questions CTA */}
          <RevealSection delay={150}>
            <div className="mt-14 rounded-xl border border-border bg-surface p-8 sm:p-10 text-center">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                Still have questions?
              </h2>
              <p className="mt-2.5 text-sm text-text-secondary">
                Reach out and our specialists will get back to you within a few hours.
              </p>
              <Link
                to="/contact"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gold-ui px-7 py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 min-h-[44px]"
              >
                Contact us
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </RevealSection>
        </main>
        <Footer />
        <FloatingActions />
      </div>
    </PageTransition>
  );
}

function FaqItem({
  q,
  a,
  index,
  isLast,
}: {
  q: string;
  a: string;
  index: number;
  isLast: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className={`${!isLast ? "border-b border-border" : ""} sr-hidden ${isVisible ? "sr-visible" : ""}`}
      style={{ transitionDelay: `${Math.min(index, 6) * 40}ms` }}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start justify-between gap-4 px-5 sm:px-7 py-5 text-left group transition-colors hover:bg-background/60"
      >
        <span className="flex items-start gap-3.5">
          <span className="mt-1 tabular text-xs font-semibold text-gold-ui shrink-0">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="font-display text-lg sm:text-xl font-semibold text-foreground transition-colors group-hover:text-gold-ui">
            {q}
          </span>
        </span>
        <ChevronDown
          className={`mt-1 h-5 w-5 shrink-0 text-text-tertiary transition-transform duration-200 ${
            open ? "rotate-180 text-gold-ui" : ""
          }`}
        />
      </button>
      {open && (
        <div className="px-5 sm:px-7 pb-5 pl-12 sm:pl-14 text-sm leading-relaxed text-text-secondary whitespace-pre-line">
          {a}
        </div>
      )}
    </div>
  );
}
