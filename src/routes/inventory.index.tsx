import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { z } from "zod";
import { Header, Footer } from "@/components/site-chrome";
import { CarCard } from "@/components/car-card";
import { FloatingActions } from "@/components/floating-actions";
import { SkeletonCard } from "@/components/skeleton";
import { PageTransition } from "@/components/page-transition";
import { SEO } from "@/components/seo";
import { useScrollReveal, useStaggerReveal } from "@/hooks/useScrollReveal";
import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, X, Filter } from "lucide-react";

const searchSchema = z.object({
  bodyType: z.string().optional(),
  make: z.string().optional(),
  fuelType: z.string().optional(),
  transmission: z.string().optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional(),
  sort: z.enum(["newest", "price_asc", "price_desc", "year_desc"]).optional(),
});

export const Route = createFileRoute("/inventory/")({
  validateSearch: searchSchema,
  component: InventoryPage,
  head: () => ({
    meta: [
      { title: "Inventory — SHYN RIDE" },
      {
        name: "description",
        content:
          "Browse our curated pre-owned luxury inventory in Bangalore. Filter by make, body style, fuel and budget.",
      },
      { property: "og:title", content: "Inventory — SHYN RIDE" },
      { property: "og:url", content: "/inventory" },
    ],
    links: [{ rel: "canonical", href: "/inventory" }],
  }),
});

const BODY_TYPES = ["Sedan", "SUV", "Coupe", "Convertible"];
const MAKES = ["BMW", "Mercedes-Benz", "Porsche", "Land Rover", "Audi", "Jaguar"];
const FUELS = ["Petrol", "Diesel", "Hybrid", "Electric"];
const TRANSMISSIONS = ["Automatic", "Manual"];

function InventoryPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const [showMobileFilter, setShowMobileFilter] = useState(false);

  const settings = useQuery(api.settings.get);
  const cars = useQuery(api.cars.list, {
    bodyType: search.bodyType,
    make: search.make,
    fuelType: search.fuelType,
    transmission: search.transmission,
    minPrice: search.minPrice,
    maxPrice: search.maxPrice,
    sort: search.sort,
  });

  const { ref: headerRef, isVisible: headerVisible } = useScrollReveal<HTMLDivElement>();
  const { containerRef, visibleItems } = useStaggerReveal(cars?.length ?? 0);

  useEffect(() => {
    if (!showMobileFilter) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowMobileFilter(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showMobileFilter]);

  const update = (patch: Partial<z.infer<typeof searchSchema>>) => {
    navigate({
      search: (s) => ({ ...s, ...patch }) as z.infer<typeof searchSchema>,
    });
  };

  const activeFilterCount = [
    search.bodyType,
    search.make,
    search.fuelType,
    search.transmission,
    search.minPrice !== undefined || search.maxPrice !== undefined ? "price" : undefined,
  ].filter(Boolean).length;

  const hasFilters = activeFilterCount > 0;

  const clearAllFilters = () => {
    navigate({
      search: { sort: search.sort } as z.infer<typeof searchSchema>,
    });
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-background text-foreground relative">
        <SEO
          title="Inventory — SHYN RIDE"
          description="Browse certified pre-owned luxury cars in Indiranagar, Bangalore. Filter by marque, body style, fuel, and budget."
          url="https://shynride.in/inventory"
        />
        <Header />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-8 pb-24 md:py-14">
          <div ref={headerRef} className={`sr-hidden ${headerVisible ? "sr-visible" : ""}`}>
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-ui">
                  Inventory
                </div>
                <h1 className="mt-1.5 font-display text-3xl sm:text-4xl md:text-5xl font-semibold">
                  Available Automobiles
                </h1>
              </div>

              <button
                type="button"
                onClick={() => setShowMobileFilter(true)}
                className="flex lg:hidden items-center gap-2 rounded-lg bg-surface border border-border px-3.5 py-2.5 text-xs font-semibold text-text-primary hover:border-gold-ui transition-colors min-h-[44px]"
              >
                <Filter className="w-4 h-4 text-gold-ui" />
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </button>
            </div>

            <p className="mt-2.5 max-w-xl text-sm text-text-secondary">
              {cars === undefined
                ? "Loading live showroom inventory..."
                : `${cars.length} vehicle${cars.length === 1 ? "" : "s"} currently available. Every listing is 150\u2011point inspected and transparently priced.`}
            </p>
          </div>

          {/* Filter Bar */}
          <div className="mt-6 md:mt-10 rounded-xl border border-border bg-surface p-3.5 md:p-4">
            <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <div className="hidden sm:flex items-center gap-1.5 text-text-tertiary shrink-0 mr-1">
                  <SlidersHorizontal className="h-4 w-4" />
                </div>
                <FilterChip
                  label="All"
                  active={!search.bodyType}
                  onClick={() => update({ bodyType: undefined })}
                />
                {BODY_TYPES.map((bt) => (
                  <FilterChip
                    key={bt}
                    label={bt}
                    active={search.bodyType === bt}
                    onClick={() => update({ bodyType: search.bodyType === bt ? undefined : bt })}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2 pt-3 lg:pt-0 border-t border-border/60 lg:border-0">
                <span className="text-xs text-text-tertiary sm:hidden">
                  {cars === undefined ? "Loading…" : `${cars.length} shown`}
                </span>
                <select
                  aria-label="Filter by make"
                  value={search.make ?? ""}
                  onChange={(e) => update({ make: e.target.value || undefined })}
                  className="hidden lg:block rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:border-gold-ui focus:outline-none min-h-[40px]"
                >
                  <option value="">All makes</option>
                  {MAKES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by fuel type"
                  value={search.fuelType ?? ""}
                  onChange={(e) => update({ fuelType: e.target.value || undefined })}
                  className="hidden sm:block rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:border-gold-ui focus:outline-none min-h-[40px]"
                >
                  <option value="">Any fuel</option>
                  {FUELS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by transmission"
                  value={search.transmission ?? ""}
                  onChange={(e) => update({ transmission: e.target.value || undefined })}
                  className="hidden sm:block rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:border-gold-ui focus:outline-none min-h-[40px]"
                >
                  <option value="">Any transmission</option>
                  {TRANSMISSIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <div className="ml-auto flex items-center gap-2">
                  <span className="text-xs font-medium text-text-tertiary">Sort:</span>
                  <select
                    aria-label="Sort inventory"
                    value={search.sort ?? "newest"}
                    onChange={(e) =>
                      update({
                        sort: e.target.value as z.infer<typeof searchSchema>["sort"],
                      })
                    }
                    className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:border-gold-ui focus:outline-none min-h-[40px]"
                  >
                    <option value="newest">Newest</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="year_desc">Year: Newest</option>
                  </select>
                </div>
              </div>
            </div>

            {hasFilters && (
              <div className="mt-3 pt-3 border-t border-border/50 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
                  {search.minPrice !== undefined && (
                    <span className="rounded-md bg-background border border-border px-2.5 py-1">
                      Min ₹{(search.minPrice / 100000).toFixed(0)}L
                    </span>
                  )}
                  {search.maxPrice !== undefined && (
                    <span className="rounded-md bg-background border border-border px-2.5 py-1">
                      Max ₹{(search.maxPrice / 100000).toFixed(0)}L
                    </span>
                  )}
                  {search.make && (
                    <span className="rounded-md bg-background border border-border px-2.5 py-1">
                      {search.make}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-gold-ui hover:underline"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear all filters
                </button>
              </div>
            )}
          </div>

          {cars === undefined ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : cars.length === 0 ? (
            <div className="my-16 rounded-2xl border border-border bg-surface p-10 sm:p-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-background">
                <Search className="h-6 w-6 text-text-tertiary" />
              </div>
              <div className="mt-5 font-display text-2xl font-semibold">
                No vehicles match these filters
              </div>
              <p className="mt-2 text-sm text-text-secondary">
                Try clearing a filter or{" "}
                <Link to="/contact" className="text-gold-ui font-semibold hover:underline">
                  request bespoke sourcing
                </Link>
                .
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-6 rounded-lg bg-gold-ui px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
                >
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            <div
              ref={containerRef}
              className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 items-stretch"
            >
              {cars.map((car, i) => (
                <div
                  key={car._id}
                  className={`h-full sr-scale-hidden ${visibleItems[i] ? "sr-scale-visible" : ""}`}
                >
                  <CarCard car={car} settings={settings ?? undefined} />
                </div>
              ))}
            </div>
          )}
        </main>

        {/* Mobile Bottom Sheet Filter Modal */}
        {showMobileFilter && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter inventory"
            className="fixed inset-0 z-50 flex flex-col justify-end bg-black/70 backdrop-blur-sm lg:hidden"
          >
            <div className="bg-surface border-t border-border rounded-t-2xl p-5 space-y-5 max-h-[85dvh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <div className="flex items-center gap-2 font-display text-xl font-semibold">
                  <Filter className="w-5 h-5 text-gold-ui" /> Filter Collection
                </div>
                <button
                  type="button"
                  onClick={() => setShowMobileFilter(false)}
                  aria-label="Close filter drawer"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-text-secondary hover:bg-background hover:text-text-primary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2.5">
                  Brand / Make
                </div>
                <div className="flex flex-wrap gap-2">
                  <FilterChip
                    label="All Makes"
                    active={!search.make}
                    onClick={() => update({ make: undefined })}
                  />
                  {MAKES.map((m) => (
                    <FilterChip
                      key={m}
                      label={m}
                      active={search.make === m}
                      onClick={() => update({ make: search.make === m ? undefined : m })}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2.5">
                  Body Style
                </div>
                <div className="flex flex-wrap gap-2">
                  <FilterChip
                    label="All Styles"
                    active={!search.bodyType}
                    onClick={() => update({ bodyType: undefined })}
                  />
                  {BODY_TYPES.map((bt) => (
                    <FilterChip
                      key={bt}
                      label={bt}
                      active={search.bodyType === bt}
                      onClick={() =>
                        update({
                          bodyType: search.bodyType === bt ? undefined : bt,
                        })
                      }
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2.5">
                  Fuel Type
                </div>
                <div className="flex flex-wrap gap-2">
                  <FilterChip
                    label="Any Fuel"
                    active={!search.fuelType}
                    onClick={() => update({ fuelType: undefined })}
                  />
                  {FUELS.map((f) => (
                    <FilterChip
                      key={f}
                      label={f}
                      active={search.fuelType === f}
                      onClick={() =>
                        update({
                          fuelType: search.fuelType === f ? undefined : f,
                        })
                      }
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2.5">
                  Transmission
                </div>
                <div className="flex flex-wrap gap-2">
                  <FilterChip
                    label="Any Transmission"
                    active={!search.transmission}
                    onClick={() => update({ transmission: undefined })}
                  />
                  {TRANSMISSIONS.map((t) => (
                    <FilterChip
                      key={t}
                      label={t}
                      active={search.transmission === t}
                      onClick={() =>
                        update({
                          transmission: search.transmission === t ? undefined : t,
                        })
                      }
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-border">
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="w-1/3 border border-border rounded-lg py-3 text-xs font-semibold text-text-secondary hover:text-text-primary min-h-[44px]"
                  >
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowMobileFilter(false)}
                  className="flex-1 bg-gold-ui text-primary-foreground rounded-lg py-3 text-xs font-semibold min-h-[44px]"
                >
                  Show Cars ({cars?.length ?? 0})
                </button>
              </div>
            </div>
          </div>
        )}

        <Footer />
        <FloatingActions />
      </div>
    </PageTransition>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors min-h-[38px] ${
        active
          ? "border-gold-ui bg-gold-ui text-primary-foreground"
          : "border-border bg-background text-text-secondary hover:border-gold-ui/60 hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
}
