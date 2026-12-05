import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Header, Footer } from "@/components/site-chrome";
import { CarCard } from "@/components/car-card";
import { DeliveryTestimonials } from "@/components/delivery-testimonials";
import { FloatingActions } from "@/components/floating-actions";
import { SkeletonCard } from "@/components/skeleton";
import { PageTransition } from "@/components/page-transition";
import { SEO, getAutoDealerSchema } from "@/components/seo";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { useParallax } from "@/hooks/useParallax";
import { useCountUpString } from "@/hooks/useCountUp";
import heroImg from "@/assets/hero-showroom.jpg";
import sedanImg from "@/assets/car-sedan-1.jpg";
import suvImg from "@/assets/car-suv-1.jpg";
import coupeImg from "@/assets/car-coupe-1.jpg";
import sedan2Img from "@/assets/car-sedan-2.jpg";
import suv2Img from "@/assets/car-suv-2.jpg";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useCallback, useEffect, useState } from "react";
import {
  Shield,
  Headset,
  TrendingUp,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  Truck,
  Search,
  ClipboardCheck,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: "SHYN RIDE — Curated Pre-Owned Luxury Cars, Bangalore" },
      {
        name: "description",
        content:
          "Bangalore's curated pre-owned luxury car showroom. Mercedes-Benz, BMW, Audi, Land Rover, Porsche. 150-point certified inspection and transparent pricing.",
      },
      {
        property: "og:title",
        content: "SHYN RIDE — Curated Pre-Owned Luxury Cars, Bangalore",
      },
      {
        property: "og:description",
        content:
          "Curated luxury pre-owned cars in Bangalore. 150-point inspection, transparent pricing, doorstep test drives.",
      },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
});

function HomePage() {
  const settings = useQuery(api.settings.get);

  return (
    <PageTransition>
      <div className="min-h-screen bg-background text-foreground">
        <SEO jsonLd={getAutoDealerSchema(settings ?? undefined)} />
        <Header />
        <main>
          <HeroSection />
          <BrandMarquee />
          <TheShowroom />
          <TrustStrip />
          <FeaturedInventory settings={settings ?? undefined} />
          <DeliveryTestimonials />
          <WhyShynRide />
          <HowItWorks />
          <BudgetBands />
          <SellCTA />
          <LifestyleGallery />
          <FinalCTA />
        </main>
        <Footer />
        <FloatingActions />
      </div>
    </PageTransition>
  );
}

/* ─── Hero ─── */
const HERO_SLIDES = [
  {
    src: heroImg,
    alt: "SHYN RIDE luxury showroom display in Bangalore",
  },
  {
    src: sedanImg,
    alt: "Pre-owned executive sedan showcase",
  },
  {
    src: suvImg,
    alt: "Pre-owned flagship SUV showcase",
  },
  {
    src: coupeImg,
    alt: "Pre-owned grand tourer coupe",
  },
];

function HeroSection() {
  const { ref: parallaxRef, offset } = useParallax(0.12);
  const siteContent = useQuery(api.siteContent.getAll);
  const hero = (siteContent?.hero ?? {}) as {
    headline?: string;
    subhead?: string;
    cta?: string;
  };

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, duration: 35 }, [
    Autoplay({ delay: 6000, stopOnInteraction: false }),
  ]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
  }, [emblaApi, onSelect]);

  return (
    <section
      ref={parallaxRef}
      className="relative h-[68dvh] min-h-[480px] md:h-[88dvh] md:min-h-[620px] w-full overflow-hidden bg-[#0B0C0E]"
    >
      <div className="absolute inset-0 h-full w-full" ref={emblaRef}>
        <div className="flex h-full w-full touch-pan-y">
          {HERO_SLIDES.map((slide, index) => (
            <div
              key={index}
              className="relative min-w-0 flex-[0_0_100%] h-full w-full overflow-hidden"
            >
              <div className="h-full w-full" style={{ transform: `translateY(${offset}px)` }}>
                <img
                  src={slide.src}
                  alt={slide.alt}
                  width={1920}
                  height={1080}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  className="block h-full w-full object-cover transition-transform duration-[9000ms] ease-linear"
                  style={{
                    transform: `scale(${selectedIndex === index ? 1.04 : 1})`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Editorial scrim for consistent contrast in both light and dark modes */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/30 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent pointer-events-none" />

      {/* Slide Indicators */}
      <div className="absolute bottom-6 sm:bottom-10 right-5 sm:right-8 flex gap-2 z-10">
        {HERO_SLIDES.map((_, index) => (
          <button
            type="button"
            key={index}
            onClick={() => emblaApi?.scrollTo(index)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              selectedIndex === index ? "w-8 bg-[#D4B074]" : "w-2.5 bg-white/35 hover:bg-white/60"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-5 sm:px-6 pb-12 sm:pb-20 pointer-events-none">
        <div className="max-w-2xl pointer-events-auto">
          <div className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-[#D4B074]">
            Indiranagar · Bangalore
          </div>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl lg:text-7xl font-semibold leading-[1.06] text-white">
            {hero.headline || "Curated Pre-Owned Luxury Automobiles"}
          </h1>
          <p className="mt-4 max-w-lg text-sm sm:text-base leading-relaxed text-white/85 md:text-lg">
            {hero.subhead ??
              "Certified single-owner European and flagship motorcars, 150-point inspected and presented without sales theatre."}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              to="/inventory"
              className="group inline-flex items-center gap-2.5 rounded-lg bg-[#C9A86A] px-6 py-3.5 text-sm font-semibold text-[#111215] transition-colors hover:bg-[#D4B074] min-h-[44px]"
            >
              {hero.cta ?? "Explore Inventory"}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link
              to="/sell-your-car"
              className="group inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-black/30 px-5 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:border-white/50 hover:bg-black/45 min-h-[44px]"
            >
              Sell Your Car
              <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Brand Marquee ─── */
function BrandMarquee() {
  const brands = [
    "MERCEDES-BENZ",
    "BMW",
    "AUDI",
    "PORSCHE",
    "LAND ROVER",
    "JAGUAR",
    "VOLVO",
    "LEXUS",
  ];

  return (
    <section
      aria-label="Featured marques"
      className="border-y border-border bg-surface/50 py-4 overflow-hidden"
    >
      <div className="animate-marquee flex whitespace-nowrap">
        {[...brands, ...brands].map((brand, i) => (
          <span
            key={i}
            className="mx-8 sm:mx-12 inline-flex items-center text-xs sm:text-sm font-semibold tracking-[0.2em] text-text-secondary"
          >
            {brand}
          </span>
        ))}
      </div>
    </section>
  );
}

/* ─── The Showroom ─── */
function TheShowroom() {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <section ref={ref} className="bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-center sr-hidden ${isVisible ? "sr-visible" : ""}`}
        >
          <div className="lg:col-span-7">
            <SectionEyebrow>The Showroom</SectionEyebrow>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl md:text-5xl leading-tight text-foreground">
              A quieter space for serious automobiles
            </h2>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-text-secondary leading-relaxed">
              Visit our Indiranagar floor for private viewings, complete service dossiers, and
              direct conversations with our specialists.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border bg-surface p-5 h-full">
              <div className="text-xs font-semibold uppercase tracking-wider text-gold-ui">
                Hours
              </div>
              <div className="mt-1.5 text-sm font-semibold text-foreground">
                Mon – Sat: 10 AM – 8 PM
              </div>
              <div className="mt-0.5 text-xs text-text-secondary">Sunday by appointment</div>
            </div>
            <div className="rounded-xl border border-border bg-surface p-5 h-full">
              <div className="text-xs font-semibold uppercase tracking-wider text-gold-ui">
                Experience
              </div>
              <div className="mt-1.5 text-sm font-semibold text-foreground">
                Private Viewing Lounge
              </div>
              <div className="mt-0.5 text-xs text-text-secondary">
                Doorstep test drives across Bangalore
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Trust Strip ─── */
function TrustStrip() {
  const siteContent = useQuery(api.siteContent.getAll);
  const stats: { value: string; label: string }[] =
    (siteContent?.trust_stats as { value: string; label: string }[]) ?? [];
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  if (stats.length === 0) return null;

  return (
    <section ref={ref} className="border-y border-border bg-surface py-10 sm:py-14 overflow-hidden">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 sm:px-6 md:grid-cols-4">
        {stats.map((s, i) => (
          <StatItem key={i} value={s.value} label={s.label} delay={i * 80} visible={isVisible} />
        ))}
      </div>
    </section>
  );
}

function StatItem({
  value,
  label,
  delay,
  visible,
}: {
  value: string;
  label: string;
  delay: number;
  visible: boolean;
}) {
  const { ref, displayValue } = useCountUpString(value, { duration: 1800 });
  return (
    <div
      ref={ref}
      className={`text-center md:text-left sr-hidden ${visible ? "sr-visible" : ""}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="tabular font-display font-semibold text-3xl sm:text-4xl text-text-primary md:text-5xl">
        {displayValue}
      </div>
      <div className="mt-1.5 text-xs sm:text-sm font-medium text-text-secondary">{label}</div>
    </div>
  );
}

/* ─── Featured Inventory ─── */
function FeaturedInventory({
  settings,
}: {
  settings?: {
    emiDownPaymentPct: number;
    emiAnnualRatePct: number;
    emiTenureMonths: number;
  };
}) {
  const featured = useQuery(api.cars.list, {
    featured: true,
    limit: 8,
    sort: "newest",
  });
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: "start",
    slidesToScroll: 1,
    containScroll: "trimSnaps",
  });

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((index: number) => emblaApi && emblaApi.scrollTo(index), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
  }, [emblaApi, onSelect, featured?.length]);

  return (
    <section className="py-14 sm:py-20 overflow-hidden">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div
          ref={ref}
          className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 sr-hidden ${isVisible ? "sr-visible" : ""}`}
        >
          <div>
            <SectionEyebrow>Featured Collection</SectionEyebrow>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl md:text-5xl">On the floor now</h2>
            <p className="mt-2 max-w-md text-sm text-text-secondary">
              Hand-selected examples currently available for inspection and delivery.
            </p>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 pt-1 sm:pt-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={scrollPrev}
                disabled={!canScrollPrev}
                aria-label="Previous featured car"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:border-gold-ui hover:text-gold-ui disabled:opacity-30 disabled:pointer-events-none"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={scrollNext}
                disabled={!canScrollNext}
                aria-label="Next featured car"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:border-gold-ui hover:text-gold-ui disabled:opacity-30 disabled:pointer-events-none"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <Link
              to="/inventory"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-xs sm:text-sm font-semibold text-text-primary transition-colors hover:border-gold-ui hover:text-gold-ui min-h-[44px]"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Carousel Viewport — items-stretch ensures even card heights */}
        <div className="mt-8 overflow-hidden" ref={emblaRef}>
          <div className="flex items-stretch -ml-4 touch-pan-y">
            {featured === undefined
              ? Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="pl-4 min-w-0 flex-[0_0_88%] sm:flex-[0_0_48%] lg:flex-[0_0_33.333%] shrink-0"
                  >
                    <SkeletonCard />
                  </div>
                ))
              : featured.map((car) => (
                  <div
                    key={car._id}
                    className="pl-4 min-w-0 flex-[0_0_88%] sm:flex-[0_0_48%] lg:flex-[0_0_33.333%] shrink-0"
                  >
                    <CarCard car={car} settings={settings} />
                  </div>
                ))}
          </div>
        </div>

        {/* Slide Indicators */}
        {scrollSnaps.length > 1 && (
          <div className="mt-6 flex justify-center items-center gap-2">
            {scrollSnaps.map((_, index) => (
              <button
                type="button"
                key={index}
                onClick={() => scrollTo(index)}
                aria-label={`Go to slide ${index + 1}`}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  selectedIndex === index
                    ? "w-8 bg-gold-ui"
                    : "w-2.5 bg-border hover:bg-text-tertiary"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ─── Lifestyle Gallery ─── */
function LifestyleGallery() {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <section ref={ref} className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className={`sr-hidden ${isVisible ? "sr-visible" : ""}`}>
          <SectionEyebrow>Showroom Floor</SectionEyebrow>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl md:text-5xl">
            Prepared to collector standards
          </h2>
          <p className="mt-2 max-w-md text-sm text-text-secondary">
            Every car is detailed, documented, and stored indoors prior to handover.
          </p>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2">
          <GalleryImage
            src={sedanImg}
            alt="Executive sedan on the showroom floor"
            className="col-span-2 row-span-2 aspect-[4/3] md:aspect-auto"
            visible={isVisible}
            delay={60}
          />
          <GalleryImage src={suvImg} alt="Flagship luxury SUV" visible={isVisible} delay={120} />
          <GalleryImage
            src={coupeImg}
            alt="Grand tourer sports coupe"
            visible={isVisible}
            delay={180}
          />
          <GalleryImage
            src={sedan2Img}
            alt="Chauffeur-grade sedan"
            visible={isVisible}
            delay={240}
          />
          <GalleryImage
            src={suv2Img}
            alt="All-wheel-drive luxury SUV"
            visible={isVisible}
            delay={300}
          />
        </div>
      </div>
    </section>
  );
}

function GalleryImage({
  src,
  alt,
  className = "",
  visible,
  delay,
}: {
  src: string;
  alt: string;
  className?: string;
  visible: boolean;
  delay: number;
}) {
  return (
    <div
      className={`group relative overflow-hidden rounded-xl border border-border/60 sr-scale-hidden ${visible ? "sr-scale-visible" : ""} ${className || "aspect-[4/3]"}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        width={800}
        height={600}
        className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="absolute bottom-3 left-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <span className="text-xs font-semibold text-white">{alt}</span>
      </div>
    </div>
  );
}

/* ─── Why SHYN RIDE ─── */
function WhyShynRide() {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();
  const features = [
    {
      icon: Shield,
      title: "150-Point Certified Inspection",
      desc: "Every car passes a comprehensive mechanical, paint-depth, and documentation audit before listing.",
    },
    {
      icon: TrendingUp,
      title: "Transparent Market Pricing",
      desc: "Researched, upfront valuations with clear service history and zero hidden dealership fees.",
    },
    {
      icon: Headset,
      title: "Concierge & RTO Handling",
      desc: "Doorstep test drives, bank finance coordination, insurance, and end-to-end RTO transfer.",
    },
  ];

  return (
    <section ref={ref} className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className={`max-w-2xl sr-hidden ${isVisible ? "sr-visible" : ""}`}>
          <SectionEyebrow>Our Standard</SectionEyebrow>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl md:text-5xl">
            Built on provenance, not pressure
          </h2>
          <p className="mt-2 text-sm text-text-secondary">
            Clear documentation, verified service records, and honest answers on every car.
          </p>
        </div>
        {/* 1 col on mobile, 3 equal-height columns from sm+ — zero orphan cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
          {features.map((f, i) => (
            <div
              key={f.title}
              className={`flex h-full flex-col rounded-xl border border-border bg-surface p-5 sm:p-6 transition-colors hover:border-gold-ui/60 sr-hidden ${isVisible ? "sr-visible" : ""}`}
              style={{ transitionDelay: `${100 + i * 80}ms` }}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-ui/12 text-gold-ui mb-4">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground leading-snug">
                {f.title}
              </h3>
              <p className="mt-2 text-sm text-text-secondary leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── How It Works ─── */
function HowItWorks() {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();
  const steps = [
    {
      title: "Browse Verified Stock",
      desc: "Inspect full galleries, ownership count, and service history online.",
      icon: Search,
    },
    {
      title: "Private Viewing",
      desc: "Reserve a showroom slot or request a doorstep inspection in Bangalore.",
      icon: Eye,
    },
    {
      title: "150-Point Audit",
      desc: "Review our mechanical, diagnostic, and RTO clearance checklist.",
      icon: ClipboardCheck,
    },
    {
      title: "White-Glove Handover",
      desc: "Seamless payment, RC transfer paperwork, and enclosed delivery.",
      icon: Truck,
    },
  ];

  return (
    <section ref={ref} className="border-y border-border bg-surface/40 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className={`max-w-2xl sr-hidden ${isVisible ? "sr-visible" : ""}`}>
          <SectionEyebrow>Acquisition Process</SectionEyebrow>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl md:text-5xl">
            From shortlist to keys in hand
          </h2>
          <p className="mt-2 text-sm text-text-secondary">
            Four clear steps designed around your schedule.
          </p>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
          {steps.map((step, i) => (
            <div
              key={step.title}
              className={`flex h-full flex-col rounded-xl border border-border bg-surface p-5 sm:p-6 transition-colors hover:border-gold-ui/60 sr-hidden ${isVisible ? "sr-visible" : ""}`}
              style={{ transitionDelay: `${100 + i * 70}ms` }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-ui/12 text-gold-ui">
                  <step.icon className="h-4.5 w-4.5" />
                </div>
                <span className="tabular text-xs font-semibold text-text-tertiary">0{i + 1}</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-text-primary leading-snug">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-text-secondary leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Budget Bands ─── */
const BUDGET_BANDS = [
  { label: "₹15L – 25L", min: 1500000, max: 2500000, desc: "Entry luxury" },
  { label: "₹25L – 50L", min: 2500000, max: 5000000, desc: "Executive range" },
  { label: "₹50L – 1Cr", min: 5000000, max: 10000000, desc: "Flagship class" },
  { label: "₹1Cr +", min: 10000000, max: undefined, desc: "Exotic & rare" },
];

function BudgetBands() {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <section ref={ref} className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className={`sr-hidden ${isVisible ? "sr-visible" : ""}`}>
          <SectionEyebrow>Browse by Budget</SectionEyebrow>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl md:text-5xl">
            Find your price bracket
          </h2>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {BUDGET_BANDS.map((b, i) => (
            <Link
              key={b.label}
              to="/inventory"
              search={{ minPrice: b.min, maxPrice: b.max } as Record<string, number | undefined>}
              className={`group flex h-full cursor-pointer items-center justify-between rounded-xl border border-border bg-surface px-4 py-4 sm:px-5 sm:py-5 transition-colors hover:border-gold-ui sr-hidden ${isVisible ? "sr-visible" : ""}`}
              style={{ transitionDelay: `${100 + i * 70}ms` }}
            >
              <div className="min-w-0">
                <span className="block tabular font-display font-semibold text-lg sm:text-2xl text-text-primary truncate">
                  {b.label}
                </span>
                <span className="mt-0.5 block text-xs sm:text-sm font-medium text-text-secondary truncate">
                  {b.desc}
                </span>
              </div>
              <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 text-text-tertiary transition-transform duration-200 group-hover:translate-x-1 group-hover:text-gold-ui shrink-0 ml-2" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Sell CTA ─── */
function SellCTA() {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <section
      ref={ref}
      className="relative overflow-hidden py-16"
      style={{ backgroundColor: "var(--emerald-deep)" }}
    >
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-6 md:grid-cols-2 items-center">
        <div className={`sr-left-hidden ${isVisible ? "sr-left-visible" : ""}`}>
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4B074]">
            Sell or Trade-In
          </div>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold md:text-5xl text-white">
            A fair offer, without the theatre
          </h2>
          <p className="mt-4 max-w-lg text-sm sm:text-base leading-relaxed text-white/80">
            Share your vehicle details for a market-backed valuation. Once inspected and agreed,
            payment is settled the same day.
          </p>
          <Link
            to="/sell-your-car"
            className="mt-8 inline-flex items-center gap-2.5 rounded-lg bg-[#C9A86A] px-7 py-3.5 text-sm font-semibold text-[#111215] transition-colors hover:bg-[#D4B074] min-h-[44px]"
          >
            Request Valuation
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ul className={`space-y-0 sr-right-hidden ${isVisible ? "sr-right-visible" : ""}`}>
          {[
            "Complimentary inspection at your home or office.",
            "Transparent valuation benchmarked against live market comps.",
            "End-to-end RTO transfer and loan foreclosure handled.",
            "Same-day bank transfer upon acceptance.",
          ].map((step, i) => (
            <li
              key={i}
              className="flex items-center gap-5 border-t border-white/15 py-5 last:border-b"
            >
              <span className="tabular font-display text-2xl sm:text-3xl text-[#D4B074] shrink-0">
                0{i + 1}
              </span>
              <span className="text-sm sm:text-base leading-relaxed text-white">{step}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─── Final CTA ─── */
function FinalCTA() {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <section ref={ref} className="border-t border-border py-16">
      <div className="mx-auto max-w-3xl px-5 sm:px-6 text-center">
        <div className={`sr-hidden ${isVisible ? "sr-visible" : ""}`}>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground">
            Ready to inspect your next car?
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm sm:text-base text-text-secondary">
            Browse our live Bangalore inventory or tell our concierge team what you are sourcing.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3.5">
            <Link
              to="/inventory"
              className="inline-flex items-center gap-2 rounded-lg bg-gold-ui px-7 py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 min-h-[44px]"
            >
              Browse Inventory
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-7 py-3.5 text-sm font-semibold text-text-primary transition-colors hover:border-gold-ui hover:text-gold-ui min-h-[44px]"
            >
              Contact Showroom
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Shared ─── */
function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-ui">{children}</div>
  );
}
