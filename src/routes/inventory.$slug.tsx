import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState, useEffect } from "react";
import { Header, Footer } from "@/components/site-chrome";
import { FloatingActions } from "@/components/floating-actions";
import { PageTransition, RevealSection } from "@/components/page-transition";
import { SkeletonLine } from "@/components/skeleton";
import { formatINR, formatKm } from "@/lib/format";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { CarCard } from "@/components/car-card";
import { OtpVerificationModal } from "@/components/otp-verification-modal";
import {
  Calendar,
  Gauge,
  Fuel,
  Cog,
  Car,
  Palette,
  Users,
  MapPin,
  ArrowLeft,
  Send,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Share2,
  MessageCircle,
  Tag,
  FileText,
  Heart,
  Key,
  ShieldCheck,
  FileCheck,
  X,
  Maximize2,
} from "lucide-react";
import { SEO, getCarVehicleSchema } from "@/components/seo";
import { BookingModal } from "@/components/booking-modal";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import type { Id } from "../../convex/_generated/dataModel";

export const Route = createFileRoute("/inventory/$slug")({
  component: CarDetailPage,
  head: () => ({
    meta: [{ title: "Car Detail — SHYN RIDE" }],
  }),
});

function CarDetailPage() {
  const { slug } = Route.useParams();
  const car = useQuery(api.cars.getBySlug, { slug });

  if (car === undefined) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-background text-foreground">
          <Header />
          <div className="mx-auto max-w-7xl px-6 py-16">
            <SkeletonLine className="h-4 w-20" />
            <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
                <div className="aspect-[16/9] animate-pulse rounded-2xl bg-card/40" />
                <div className="grid grid-cols-5 gap-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="aspect-[4/3] animate-pulse rounded-lg bg-card/30" />
                  ))}
                </div>
              </div>
              <div className="lg:col-span-1 space-y-4">
                <SkeletonLine className="h-10 w-64" />
                <SkeletonLine className="h-6 w-32" />
                <SkeletonLine className="h-12 w-full mt-6" />
                <SkeletonLine className="h-12 w-full" />
              </div>
            </div>
          </div>
          <Footer />
        </div>
      </PageTransition>
    );
  }

  if (car === null) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-background text-foreground">
          <Header />
          <div className="mx-auto max-w-2xl px-6 py-32 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-border/20 bg-card/20">
              <Car className="h-8 w-8 text-muted-foreground/30" />
            </div>
            <div className="mt-6 font-display text-4xl">
              Sold, <span className="text-gradient-gold">perhaps.</span>
            </div>
            <p className="mt-4 text-muted-foreground/60">
              We couldn't find that car. It may have found a new home already.
            </p>
            <Link
              to="/inventory"
              className="mt-8 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-champagne transition-colors hover:text-champagne/80"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to inventory
            </Link>
          </div>
          <Footer />
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-background text-foreground pb-24 md:pb-0">
        <Header />
        <CarDetailContent car={car} />
        <Footer />
        <FloatingActions hasStickyBottomBar hideWhatsApp />
      </div>
    </PageTransition>
  );
}

function CarDetailContent({ car }: { car: any }) {
  const [active, setActive] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [showEnquiry, setShowEnquiry] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showLightbox, setShowLightbox] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [showAllFeatures, setShowAllFeatures] = useState(false);
  const [isEnquiryDrawerOpen, setIsEnquiryDrawerOpen] = useState(false);

  // Touch Swipe Gesture State
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchEndX, setTouchEndX] = useState<number | null>(null);

  const logAnalytics = useMutation(api.analytics.logEvent);

  useEffect(() => {
    try {
      logAnalytics({
        event_type: "page_view",
        car_id: car._id,
        car_slug: car.slug,
      });
    } catch {
      // ignore analytics errors
    }
  }, [car._id, car.slug, logAnalytics]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowLightbox(false);
        setIsEnquiryDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const settings = useQuery(api.settings.get);
  const relatedCars = useQuery(api.cars.getRelatedCars, {
    slug: car.slug,
    body_type: car.body_type,
  });

  const validImages = car.images.filter((im: { url: string }) => !failedUrls[im.url]);
  const displayImages = validImages.length > 0 ? validImages : car.images;
  const safeActive = Math.min(active, Math.max(displayImages.length - 1, 0));
  const img = displayImages[safeActive] ?? displayImages[0];
  const title = `${car.year} ${car.make} ${car.model} ${car.variant || ""}`.trim();
  const isLimitedOffer = car.original_price && car.original_price > car.price_inr;

  const markImageFailed = (url: string) => {
    setFailedUrls((prevMap) => (prevMap[url] ? prevMap : { ...prevMap, [url]: true }));
  };

  useEffect(() => {
    const saved = localStorage.getItem(`wishlist_${car._id}`);
    if (saved === "true") {
      setIsWishlisted(true);
    }
  }, [car._id]);

  const toggleWishlist = () => {
    const next = !isWishlisted;
    setIsWishlisted(next);
    if (next) {
      localStorage.setItem(`wishlist_${car._id}`, "true");
    } else {
      localStorage.removeItem(`wishlist_${car._id}`);
    }
  };

  const prev = () => setActive((v) => (v <= 0 ? displayImages.length - 1 : v - 1));
  const next = () => setActive((v) => (v >= displayImages.length - 1 ? 0 : v + 1));

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.targetTouches[0].clientX);
    setTouchEndX(null);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEndX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStartX === null || touchEndX === null) return;
    const distance = touchStartX - touchEndX;
    if (distance > 50) {
      next();
    } else if (distance < -50) {
      prev();
    }
    setTouchStartX(null);
    setTouchEndX(null);
  };

  // Spec Grid (12 fields — concise labels so all rows stay uniform height on mobile)
  const specGrid = [
    { label: "Make Year", value: String(car.year), icon: Calendar },
    { label: "Reg. Year", value: String(car.reg_year || car.year), icon: Calendar },
    { label: "Ownership", value: `${car.owners} Owner${car.owners > 1 ? "s" : ""}`, icon: Users },
    { label: "Fuel Type", value: car.fuel_type, icon: Fuel },
    { label: "Kilometers", value: formatKm(car.km), icon: Gauge },
    { label: "Reg. State", value: car.reg_state || "Not Specified", icon: MapPin },
    { label: "Transmission", value: car.transmission, icon: Cog },
    { label: "Color", value: car.color, icon: Palette },
    { label: "Body Type", value: car.body_type, icon: Car },
    { label: "RC Status", value: car.rc_status || "Valid", icon: FileCheck },
    {
      label: "Insurance",
      value: car.insurance_validity || "Not Specified",
      icon: ShieldCheck,
    },
    {
      label: "Keys",
      value: car.keys ? `${car.keys} ${car.keys === 1 ? "Key" : "Keys"}` : "Not Specified",
      icon: Key,
    },
  ];

  // Special badges
  const specialBadges = [];
  if (car.owners === 1)
    specialBadges.push({
      icon: Users,
      label: "Single Owner",
      desc: "Carefully maintained by a single owner.",
    });
  if (car.km < 40000)
    specialBadges.push({
      icon: Gauge,
      label: "Low Mileage",
      desc: "Driven significantly less than segment average.",
    });
  if (car.featured)
    specialBadges.push({
      icon: Tag,
      label: "Featured Listing",
      desc: "Handpicked by our experts for its exceptional quality.",
    });
  specialBadges.push({
    icon: ShieldCheck,
    label: "Certified Inspection Passed",
    desc: "Passed our rigorous 150-point quality check.",
  });

  // WhatsApp predefined message
  const whatsappLink = getWhatsAppUrl("car", car);

  const scrollToEnquiry = () => {
    setShowEnquiry(true);
    setTimeout(() => {
      document
        .getElementById("enquiry-form")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 100);
  };

  const scrollToSection = (id: string) => {
    setActiveTab(id);
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -110;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-6 py-6 md:py-10 relative">
      <SEO
        title={`${title} — SHYN RIDE`}
        description={`Explore this ${title} with ${formatKm(car.km)} driven. Certified and ready.`}
        jsonLd={getCarVehicleSchema(car)}
      />
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        carId={car._id}
        carTitle={title}
      />

      <Link
        to="/inventory"
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground/50 transition-colors hover:text-champagne mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Inventory
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative">
        {/* Left Column - Gallery & Details */}
        <div className="lg:col-span-2 space-y-8">
          {/* Gallery - MEDIA FIRST ON BOTH MOBILE AND DESKTOP */}
          <div>
            <div
              className="group relative aspect-[16/10] md:aspect-[16/9] overflow-hidden rounded-2xl bg-card cursor-pointer touch-pan-y shadow-xl border border-border/30"
              onClick={() => setShowLightbox(true)}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              {img && (
                <img
                  src={img.url}
                  alt={img.alt ?? `${title} — photo ${safeActive + 1}`}
                  onError={() => markImageFailed(img.url)}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                />
              )}
              {/* Gradient overlay for badges */}
              <div className="absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-black/30 pointer-events-none" />

              {/* Expand Icon */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 pointer-events-none">
                <div className="glass bg-background/50 backdrop-blur-md rounded-full p-4">
                  <Maximize2 className="h-6 w-6 text-white" />
                </div>
              </div>

              {/* Wishlist Toggle */}
              <button
                type="button"
                aria-label={isWishlisted ? "Remove from saved cars" : "Save car"}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWishlist();
                }}
                className="absolute top-3.5 right-3.5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-md transition-transform hover:scale-105 shadow-md"
              >
                <Heart
                  className={`h-5 w-5 transition-colors ${isWishlisted ? "fill-red-500 text-red-500" : "text-white"}`}
                />
              </button>

              {/* Status badge */}
              {car.status !== "available" && (
                <div className="absolute left-3.5 top-3.5 z-10 rounded-md bg-black/75 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-white">
                  {car.status}
                </div>
              )}

              {/* Image counter */}
              <div className="tabular absolute bottom-3.5 right-3.5 rounded-md bg-black/75 px-3 py-1.5 text-xs font-semibold text-white">
                {safeActive + 1} / {displayImages.length}
              </div>

              {/* Nav arrows (visible on touch, hover-revealed on desktop) */}
              {displayImages.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={(e) => {
                      e.stopPropagation();
                      prev();
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md opacity-90 md:opacity-0 transition-opacity md:group-hover:opacity-100 hover:bg-black/80"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={(e) => {
                      e.stopPropagation();
                      next();
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md opacity-90 md:opacity-0 transition-opacity md:group-hover:opacity-100 hover:bg-black/80"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {displayImages.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {displayImages.map((im: any, i: number) => (
                  <button
                    key={im.url || i}
                    onClick={() => setActive(i)}
                    className={`shrink-0 h-20 md:h-24 aspect-[4/3] overflow-hidden rounded-lg border-2 transition-all duration-300 ${
                      i === safeActive
                        ? "border-champagne shadow-md shadow-champagne/15 ring-1 ring-champagne/20 opacity-100"
                        : "border-transparent opacity-50 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={im.url}
                      alt=""
                      onError={() => markImageFailed(im.url)}
                      className="h-full w-full object-cover rounded-md"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Title & Price Block (Immediately Below Media) */}
          <div className="block lg:hidden space-y-4 pt-1 pb-4 border-b border-border/30">
            <div>
              <h1 className="font-bold text-2xl leading-tight text-text-primary font-display">
                {car.year} {car.make} {car.model}
              </h1>
              {car.variant && (
                <div className="mt-1 text-sm font-medium text-text-secondary">{car.variant}</div>
              )}
            </div>

            {/* Price & Badges */}
            <div className="flex items-center justify-between gap-2 bg-surface border border-border p-4 rounded-xl">
              <div>
                {isLimitedOffer && (
                  <div className="flex items-center gap-2 text-xs text-text-tertiary line-through mb-0.5 tabular">
                    {formatINR(car.original_price)}
                    <span className="bg-red-600/10 text-red-500 text-[10px] font-bold px-1.5 py-0.5 rounded border border-red-600/20">
                      LIMITED OFFER
                    </span>
                  </div>
                )}
                <div className="tabular font-display font-semibold text-3xl text-gold-display">
                  {formatINR(car.price_inr)}
                </div>
              </div>
              {car.price_negotiable && (
                <span className="rounded-md bg-background px-2.5 py-1 text-xs font-medium text-text-secondary border border-border">
                  Negotiable
                </span>
              )}
            </div>

            {/* Crisp Quick Spec Boxes Grid */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-surface/80 border border-border/50 text-center shadow-sm">
                <Gauge className="h-4 w-4 text-gold-ui mb-1" />
                <span className="text-[10px] font-medium text-text-tertiary">Driven</span>
                <span className="text-[12px] font-bold text-text-primary mt-0.5">
                  {formatKm(car.km)}
                </span>
              </div>
              <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-surface/80 border border-border/50 text-center shadow-sm">
                <Fuel className="h-4 w-4 text-gold-ui mb-1" />
                <span className="text-[10px] font-medium text-text-tertiary">Fuel</span>
                <span className="text-[12px] font-bold text-text-primary capitalize mt-0.5">
                  {car.fuel_type}
                </span>
              </div>
              <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-surface/80 border border-border/50 text-center shadow-sm">
                <Cog className="h-4 w-4 text-gold-ui mb-1" />
                <span className="text-[10px] font-medium text-text-tertiary">Transmission</span>
                <span className="text-[12px] font-bold text-text-primary capitalize mt-0.5">
                  {car.transmission}
                </span>
              </div>
              <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-surface/80 border border-border/50 text-center shadow-sm">
                <MapPin className="h-4 w-4 text-gold-ui mb-1" />
                <span className="text-[10px] font-medium text-text-tertiary">Reg State</span>
                <span className="text-[12px] font-bold text-text-primary uppercase mt-0.5">
                  {car.reg_state || "KA"}
                </span>
              </div>
              <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-surface/80 border border-border/50 text-center shadow-sm">
                <Users className="h-4 w-4 text-gold-ui mb-1" />
                <span className="text-[10px] font-medium text-text-tertiary">Ownership</span>
                <span className="text-[12px] font-bold text-text-primary mt-0.5">
                  {car.owners} Owner{car.owners > 1 ? "s" : ""}
                </span>
              </div>
              <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-surface/80 border border-border/50 text-center shadow-sm">
                <Calendar className="h-4 w-4 text-gold-ui mb-1" />
                <span className="text-[10px] font-medium text-text-tertiary">Reg Year</span>
                <span className="text-[12px] font-bold text-text-primary mt-0.5">
                  {car.reg_year || car.year}
                </span>
              </div>
            </div>
          </div>

          {/* Sticky Section Quick Nav Tabs */}
          <div className="sticky top-[68px] z-30 -mx-6 px-6 py-3 bg-background/95 backdrop-blur-md border-y border-border flex items-center gap-2 overflow-x-auto">
            {[
              { id: "overview", label: "Overview" },
              { id: "highlights", label: "Highlights" },
              { id: "history", label: "History" },
              { id: "features", label: "Features" },
              { id: "similar", label: "Similar" },
            ].map((tab) => (
              <button
                type="button"
                key={tab.id}
                onClick={() => scrollToSection(tab.id)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors min-h-[36px] ${
                  activeTab === tab.id
                    ? "bg-gold-ui text-primary-foreground"
                    : "bg-surface text-text-secondary border border-border hover:border-gold-ui/60 hover:text-text-primary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Spec Grid */}
          <RevealSection>
            <div id="overview" className="scroll-mt-36">
              <div className="text-[15px] font-bold text-text-secondary mb-4">Overview</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4 rounded-2xl border border-border/20 bg-card/10 p-5 md:p-6">
                {specGrid.map((spec, i) => (
                  <div
                    key={i}
                    className="flex flex-col bg-surface/50 border border-border/30 rounded-xl p-3.5"
                  >
                    <span className="text-[11px] font-medium text-text-tertiary mb-1 flex items-center gap-1.5">
                      <spec.icon className="h-3.5 w-3.5 text-gold-ui" />
                      {spec.label}
                    </span>
                    <span className="text-[14px] font-semibold text-text-primary capitalize">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </RevealSection>

          {/* Special About This Car */}
          {specialBadges.length > 0 && (
            <RevealSection>
              <div id="highlights" className="scroll-mt-36">
                <div className="text-[15px] font-bold text-text-secondary mb-4">
                  Special About This Car
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {specialBadges.map((badge, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3.5 rounded-xl border border-border/20 bg-surface p-4"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-ui/10 text-gold-ui">
                        <badge.icon className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-text-primary">{badge.label}</div>
                        <div className="text-[12.5px] text-text-secondary mt-0.5 leading-snug">
                          {badge.desc}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </RevealSection>
          )}

          {/* Vehicle History Report Section */}
          <RevealSection>
            <div id="history" className="scroll-mt-36">
              <section className="rounded-2xl border border-border/20 bg-card/10 p-6 md:p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                  <FileText className="w-48 h-48" />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-ui/10 text-gold-ui">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-text-primary">
                        Vehicle History Summary
                      </h3>
                      <p className="text-xs text-text-secondary mt-0.5">
                        Verified and inspected by SHYN RIDE experts.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3 md:gap-4">
                    <div className="bg-background rounded-xl p-4 border border-border/50">
                      <div className="flex justify-between items-center">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">
                          Accident
                        </div>
                        <ShieldCheck className="h-4 w-4 text-emerald-500" />
                      </div>
                      <div className="mt-1.5 text-sm font-bold text-text-primary">
                        {car.accident_history || "None Reported"}
                      </div>
                    </div>
                    <div className="bg-background rounded-xl p-4 border border-border/50">
                      <div className="flex justify-between items-center">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">
                          Service
                        </div>
                        <FileCheck className="h-4 w-4 text-gold-ui" />
                      </div>
                      <div className="mt-1.5 text-sm font-bold text-text-primary">
                        {car.service_history || "Authorized Dealer"}
                      </div>
                    </div>
                    <div className="bg-background rounded-xl p-4 border border-border/50">
                      <div className="flex justify-between items-center">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">
                          Insurance
                        </div>
                        <ShieldCheck className="h-4 w-4 text-text-tertiary" />
                      </div>
                      <div className="mt-1.5 text-sm font-bold text-text-primary">
                        {car.insurance_validity || "Not Specified"}
                      </div>
                    </div>
                    <div className="bg-background rounded-xl p-4 border border-border/50">
                      <div className="flex justify-between items-center">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">
                          RC Status
                        </div>
                        <FileCheck className="h-4 w-4 text-emerald-500" />
                      </div>
                      <div className="mt-1.5 text-sm font-bold text-text-primary">
                        {car.rc_status || "Valid"}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </RevealSection>

          {/* Description */}
          {car.description && (
            <RevealSection>
              <div className="text-[15px] font-bold text-text-secondary mb-4">Description</div>
              <div className="text-sm leading-relaxed text-text-secondary max-w-[70ch] whitespace-pre-line bg-card/10 p-5 rounded-2xl border border-border/20">
                {car.description}
              </div>
            </RevealSection>
          )}

          {/* Features */}
          {car.features.length > 0 && (
            <RevealSection>
              <div id="features" className="scroll-mt-36">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-[15px] font-bold text-text-secondary">
                    Features & Equipment
                  </div>
                  <span className="text-xs font-semibold text-text-tertiary">
                    {car.features.length} Items
                  </span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {(showAllFeatures ? car.features : car.features.slice(0, 8)).map(
                    (f: string, i: number) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 rounded-full border border-border/30 bg-surface px-3.5 py-1.5 text-xs font-medium text-text-primary"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-gold-ui" />
                        {f}
                      </div>
                    ),
                  )}
                </div>
                {car.features.length > 8 && (
                  <button
                    onClick={() => setShowAllFeatures(!showAllFeatures)}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-champagne hover:underline transition-all"
                  >
                    {showAllFeatures
                      ? "Show Less"
                      : `View All ${car.features.length} Features (+${car.features.length - 8} more)`}
                  </button>
                )}
              </div>
            </RevealSection>
          )}

          {/* Enquiry Form */}
          {showEnquiry && (
            <RevealSection>
              <div id="enquiry-form" className="scroll-mt-36">
                <EnquiryForm carId={car._id} carTitle={title} />
              </div>
            </RevealSection>
          )}
        </div>

        {/* Right Column - Sticky Rail (Desktop) */}
        <aside className="hidden lg:block lg:col-span-1">
          <div className="sticky top-28 bg-card/10 border border-border/20 rounded-2xl p-8 backdrop-blur-sm">
            <h1 className="font-bold text-3xl leading-tight text-text-primary font-display">
              {car.year} {car.make} {car.model}
            </h1>
            {car.variant && <div className="mt-2 text-lg text-text-secondary">{car.variant}</div>}

            <div className="mt-5 flex flex-wrap gap-2 text-[12px] font-medium text-text-secondary">
              <span className="bg-surface px-2.5 py-1 rounded-md border border-border/50">
                {formatKm(car.km)}
              </span>
              <span className="bg-surface px-2.5 py-1 rounded-md border border-border/50 capitalize">
                {car.fuel_type}
              </span>
              <span className="bg-surface px-2.5 py-1 rounded-md border border-border/50 capitalize">
                {car.transmission}
              </span>
              {car.reg_state && (
                <span className="bg-surface px-2.5 py-1 rounded-md border border-border/50 uppercase">
                  {car.reg_state}
                </span>
              )}
            </div>

            <div className="mt-8 border-t border-border/20 pt-8">
              <div className="flex flex-col">
                {isLimitedOffer && (
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-medium text-text-tertiary line-through">
                      {formatINR(car.original_price)}
                    </span>
                    <span className="bg-red-600/10 text-red-500 border border-red-600/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <Tag className="w-3 h-3" /> Limited Offer
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div className="tabular font-bold text-4xl text-text-primary text-gradient-gold font-display">
                    {formatINR(car.price_inr)}
                  </div>
                  {car.price_negotiable && (
                    <div className="rounded-md bg-surface px-2.5 py-1 text-[11px] font-medium text-text-secondary border border-border">
                      Negotiable
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3">
              <button
                type="button"
                onClick={scrollToEnquiry}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-gold-ui px-4 py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 min-h-[48px]"
              >
                Enquire About This Car
              </button>
              <button
                type="button"
                onClick={() => setIsBookingOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-surface border border-border px-4 py-3.5 text-sm font-semibold text-text-primary transition-colors hover:border-gold-ui hover:text-gold-ui min-h-[48px]"
              >
                Schedule a Test Drive
              </button>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-[#1F9E4E]/12 border border-[#1F9E4E]/30 px-4 py-3.5 text-sm font-semibold text-[#1F9E4E] transition-colors hover:bg-[#1F9E4E]/20 min-h-[48px]"
              >
                <MessageCircle className="h-5 w-5" />
                Chat on WhatsApp
              </a>
            </div>

            <div className="mt-8 flex items-center justify-center gap-4 text-text-tertiary">
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title, url: window.location.href });
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                  }
                }}
                className="flex items-center gap-2 text-sm hover:text-champagne transition-colors"
              >
                <Share2 className="h-4 w-4" /> Share
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Related Cars */}
      {relatedCars && relatedCars.length > 0 && (
        <RevealSection>
          <div id="similar" className="mt-16 border-t border-border pt-12 scroll-mt-36">
            <h2 className="font-display text-2xl md:text-3xl mb-6">Similar Automobiles</h2>
            <div className="flex items-stretch overflow-x-auto gap-5 pb-6 snap-x">
              {relatedCars.map((relatedCar) => (
                <div key={relatedCar._id} className="w-[280px] md:w-[340px] shrink-0 snap-start">
                  <CarCard car={relatedCar as any} settings={settings ?? undefined} />
                </div>
              ))}
            </div>
          </div>
        </RevealSection>
      )}

      {/* Mobile Bottom Sticky Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-border px-4 py-3 shadow-lg flex items-center justify-between gap-2 slide-up-fade">
        <div className="min-w-0">
          {isLimitedOffer && (
            <div className="tabular text-[11px] font-medium text-text-tertiary line-through">
              {formatINR(car.original_price)}
            </div>
          )}
          <div className="tabular font-display font-semibold text-xl text-gold-display leading-tight truncate">
            {formatINR(car.price_inr)}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
            className="flex items-center justify-center h-11 w-11 rounded-lg bg-[#1F9E4E]/15 border border-[#1F9E4E]/30 text-[#1F9E4E]"
          >
            <MessageCircle className="h-5 w-5" />
          </a>
          <button
            type="button"
            onClick={() => setIsBookingOpen(true)}
            className="rounded-lg border border-border bg-background px-3 py-2.5 text-xs font-semibold text-text-primary min-h-[44px]"
          >
            Test Drive
          </button>
          <button
            type="button"
            onClick={() => setIsEnquiryDrawerOpen(true)}
            className="rounded-lg bg-gold-ui px-4 py-2.5 text-xs font-semibold text-primary-foreground min-h-[44px]"
          >
            Enquire
          </button>
        </div>
      </div>

      {/* Mobile Enquiry Bottom Drawer */}
      {isEnquiryDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enquire about vehicle"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
        >
          <div className="w-full max-w-lg rounded-t-2xl sm:rounded-2xl border-t border-border bg-surface p-5 sm:p-6 shadow-2xl max-h-[88dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-3 mb-2">
              <div>
                <h3 className="font-display font-semibold text-xl text-text-primary">
                  Enquire About Vehicle
                </h3>
                <p className="text-xs text-text-secondary">{title}</p>
              </div>
              <button
                type="button"
                aria-label="Close enquiry drawer"
                onClick={() => setIsEnquiryDrawerOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-text-secondary hover:text-text-primary transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <EnquiryForm carId={car._id} carTitle={title} />
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {showLightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Vehicle photo gallery"
          className="fixed inset-0 z-[100] bg-black/95 flex flex-col"
        >
          <div className="absolute top-4 right-4 z-[110] flex items-center gap-3">
            <div className="tabular bg-black/70 border border-white/15 text-white rounded-md px-3.5 py-2 font-semibold text-xs">
              {safeActive + 1} / {displayImages.length}
            </div>
            <button
              type="button"
              aria-label="Close gallery"
              onClick={() => setShowLightbox(false)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-black/70 border border-white/15 text-white hover:bg-white/20 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="flex-1 relative flex items-center justify-center p-4 md:p-12 touch-pan-y"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <img
              src={img?.url}
              alt={img?.alt ?? "Fullscreen car view"}
              onError={() => img?.url && markImageFailed(img.url)}
              onClick={() => setIsZoomed((v) => !v)}
              className={`max-h-full max-w-full object-contain select-none transition-transform duration-300 ${
                isZoomed ? "scale-150 cursor-zoom-out" : "scale-100 cursor-zoom-in"
              }`}
            />
            {displayImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={prev}
                  className="absolute left-3 md:left-10 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-black/70 border border-white/15 text-white hover:bg-white/20 transition-colors"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={next}
                  className="absolute right-3 md:right-10 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-black/70 border border-white/15 text-white hover:bg-white/20 transition-colors"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          {/* Lightbox Thumbnails */}
          {displayImages.length > 1 && (
            <div className="h-24 bg-black/50 border-t border-white/10 flex items-center justify-center gap-2 overflow-x-auto px-4 py-2">
              {displayImages.map((im: any, i: number) => (
                <button
                  key={im.url || i}
                  onClick={() => setActive(i)}
                  className={`shrink-0 h-full aspect-[4/3] rounded border-2 transition-all ${
                    i === safeActive
                      ? "border-champagne opacity-100"
                      : "border-transparent opacity-40 hover:opacity-100"
                  }`}
                >
                  <img
                    src={im.url}
                    alt=""
                    onError={() => markImageFailed(im.url)}
                    className="w-full h-full object-cover rounded-sm"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}

function EnquiryForm({ carId, carTitle }: { carId: Id<"cars">; carTitle: string }) {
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

  const handlePreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (honeypot) return;

    if (!form.name.trim() || !form.phone.trim()) {
      setError("Please enter your name and mobile number.");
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
        type: "car_enquiry",
        car_id: carId,
        car_details: { car: carTitle },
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

  if (done) {
    return (
      <div className="mt-8 rounded-2xl border border-champagne/20 bg-card/20 p-8 text-center animate-fade-in-scale">
        <CheckCircle2 className="mx-auto h-10 w-10 text-champagne" />
        <div className="mt-4 font-display text-2xl">We'll be in touch.</div>
        <p className="mt-2 text-sm text-muted-foreground/70">
          Your enquiry for the {carTitle} has been received.
        </p>
      </div>
    );
  }

  return (
    <>
      <form
        className="mt-8 space-y-4 rounded-2xl border border-border/20 bg-card/10 p-8 md:p-10"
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
        <div className="text-[11px] font-bold uppercase tracking-[0.35em] text-champagne mb-6">
          Enquire about this car
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Name *"
            value={form.name}
            onChange={(v) => setForm({ ...form, name: v })}
            required
          />
          <Input
            label="Phone *"
            value={form.phone}
            onChange={(v) => setForm({ ...form, phone: v })}
            required
            inputMode="tel"
          />
          <Input
            label="Email Address *"
            type="email"
            value={form.email}
            onChange={(v) => setForm({ ...form, email: v })}
            required
            inputMode="email"
            className="md:col-span-2"
          />
        </div>
        <div className="mt-4">
          <label className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
            Message (optional)
          </label>
          <textarea
            rows={3}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="mt-2 w-full rounded-lg border border-border bg-background px-4 py-3 text-base sm:text-sm text-foreground focus:border-gold-ui focus:outline-none resize-none"
            placeholder="I'd like to schedule a test drive…"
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
          className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-lg bg-gold-ui px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 min-h-[48px]"
        >
          <Send className="h-4 w-4" />
          {sending ? "Sending…" : "Verify OTP & Send Enquiry"}
        </button>
      </form>

      <OtpVerificationModal
        isOpen={showOtpModal}
        onClose={() => setShowOtpModal(false)}
        contact={form.phone}
        contactType="phone"
        email={form.email}
        onVerified={handleFinalSubmit}
        title={`Verify details for ${carTitle}`}
      />
    </>
  );
}

function Input({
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
  inputMode?: "tel" | "email" | "text";
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60">
        {label}
      </label>
      <input
        type={type}
        inputMode={inputMode}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-xl border border-border/30 bg-card/30 px-4 py-3 text-sm text-foreground transition-all duration-300 focus:border-champagne/40 focus:outline-none"
      />
    </div>
  );
}
