import { createFileRoute, Link } from "@tanstack/react-router";
import { Header, Footer } from "@/components/site-chrome";
import { FloatingActions } from "@/components/floating-actions";
import { PageTransition, RevealSection } from "@/components/page-transition";
import { DeliveryTestimonials } from "@/components/delivery-testimonials";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { useCountUpString } from "@/hooks/useCountUp";
import heroImg from "@/assets/hero-showroom.jpg";
import suvImg from "@/assets/car-suv-1.jpg";
import { Shield, Users, Eye, Heart, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({
    meta: [
      { title: "About — SHYN RIDE" },
      {
        name: "description",
        content:
          "SHYN RIDE is a Bangalore-based curated pre-owned luxury car showroom. Fewer, better cars. Certified, transparent, unhurried.",
      },
      { property: "og:title", content: "About — SHYN RIDE" },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
});

function AboutPage() {
  const { ref: headerRef, isVisible: headerVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <PageTransition>
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        <main>
          {/* Hero */}
          <section className="relative overflow-hidden">
            <div className="absolute inset-0">
              <img
                src={heroImg}
                alt="SHYN RIDE showroom"
                className="h-full w-full object-cover opacity-20"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
            </div>
            <div ref={headerRef} className="relative mx-auto max-w-4xl px-6 py-32 md:py-40">
              <div className={`sr-hidden ${headerVisible ? "sr-visible" : ""}`}>
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-ui">
                  About SHYN RIDE
                </div>
                <h1 className="mt-3 font-display text-4xl sm:text-5xl md:text-6xl font-semibold leading-tight">
                  Fewer cars, chosen carefully
                </h1>
                <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-text-secondary">
                  A deliberate showroom in Indiranagar for people who care about the provenance of
                  the car they drive and the transparency of buying it.
                </p>
              </div>
            </div>
          </section>

          {/* Story */}
          <section className="py-28">
            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-16 px-6 md:grid-cols-2">
              <RevealSection direction="left">
                <div className="space-y-6 text-base leading-relaxed text-foreground/80">
                  <p>
                    SHYN RIDE started in 2019 from a simple idea: pre-owned luxury cars in India
                    deserve better. Better curation, better inspection, better presentation, and
                    above all — a better buying experience.
                  </p>
                  <p>
                    We keep a tight floor of handpicked cars — Mercedes-Benz, BMW, Audi, Land Rover,
                    Porsche, Jaguar. Every car undergoes a 150-point mechanical, cosmetic and
                    paperwork inspection. Service history is verified. Odometers are audited.
                    Anything that isn't right is fixed, or the car doesn't make it to the floor.
                  </p>
                  <p>
                    We price honestly against the current market, and we tell you what's on the
                    price tag. No theatre. No pressure. Come in, sit in the car, drive it. Take your
                    time.
                  </p>
                </div>
              </RevealSection>
              <RevealSection direction="right" delay={200}>
                <div className="relative overflow-hidden rounded-2xl">
                  <img
                    src={suvImg}
                    alt="Premium SUV at SHYN RIDE"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent" />
                </div>
              </RevealSection>
            </div>
          </section>

          {/* Values */}
          <section className="border-y border-border/20 bg-card/10 py-28">
            <div className="mx-auto max-w-6xl px-6">
              <RevealSection>
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-ui">
                  Our principles
                </div>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl md:text-5xl">
                  What we stand for
                </h2>
              </RevealSection>
              <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 items-stretch">
                {[
                  {
                    icon: Shield,
                    title: "Integrity",
                    desc: "Every car, every price, every detail — exactly as represented. No exceptions.",
                  },
                  {
                    icon: Eye,
                    title: "Transparency",
                    desc: "Full inspection reports, service history, and honest pricing. Ask us anything.",
                  },
                  {
                    icon: Heart,
                    title: "Care",
                    desc: "We treat every car and every client with the attention they deserve.",
                  },
                  {
                    icon: Users,
                    title: "Community",
                    desc: "Building a community of car enthusiasts who value quality over quantity.",
                  },
                ].map((v, i) => (
                  <RevealSection key={v.title} direction="scale" delay={i * 80} className="h-full">
                    <div className="flex h-full flex-col rounded-xl border border-border bg-surface p-6 transition-colors hover:border-gold-ui/60">
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gold-ui/12 text-gold-ui">
                        <v.icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-5 font-display text-xl font-semibold text-text-primary">
                        {v.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-text-secondary">{v.desc}</p>
                    </div>
                  </RevealSection>
                ))}
              </div>
            </div>
          </section>

          {/* Stats */}
          <section className="py-28">
            <div className="mx-auto max-w-6xl px-6">
              <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
                {[
                  { k: "Since", v: "2019" },
                  { k: "Cars sold", v: "300+" },
                  { k: "Return rate", v: "0.4%" },
                ].map((s, i) => (
                  <AboutStat key={s.k} value={s.v} label={s.k} index={i} />
                ))}
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="border-t border-border/20 py-28">
            <div className="mx-auto max-w-3xl px-6 text-center">
              <RevealSection>
                <h2 className="font-display text-3xl sm:text-4xl md:text-5xl">
                  Come visit our showroom
                </h2>
                <p className="mx-auto mt-4 max-w-lg text-sm sm:text-base text-text-secondary">
                  We're in Indiranagar, Bangalore. Walk in, or schedule an appointment — we'll have
                  your favourite ready.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-4">
                  <Link
                    to="/inventory"
                    className="inline-flex items-center gap-2 rounded-lg bg-gold-ui px-7 py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 min-h-[44px]"
                  >
                    View inventory
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-7 py-3.5 text-sm font-semibold text-foreground transition-colors hover:border-gold-ui hover:text-gold-ui min-h-[44px]"
                  >
                    Contact us
                  </Link>
                </div>
              </RevealSection>
            </div>
          </section>
          <DeliveryTestimonials />
        </main>
        <Footer />
        <FloatingActions />
      </div>
    </PageTransition>
  );
}

function AboutStat({ value, label, index }: { value: string; label: string; index: number }) {
  const { ref: sRef, isVisible } = useScrollReveal<HTMLDivElement>();
  const { ref, displayValue } = useCountUpString(value, { duration: 2200 });

  return (
    <div
      ref={(el) => {
        (sRef as any).current = el;
        (ref as any).current = el;
      }}
      className={`text-center sr-hidden ${isVisible ? "sr-visible" : ""}`}
      style={{ transitionDelay: `${index * 150}ms` }}
    >
      <div className="tabular font-display text-5xl text-gradient-gold md:text-6xl">
        {displayValue}
      </div>
      <div className="mt-3 text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground/60">
        {label}
      </div>
    </div>
  );
}
