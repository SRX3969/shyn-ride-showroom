import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { formatINR, formatKm } from "@/lib/format";
import { calculateEMI } from "@/lib/utils";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import fallbackCarImg from "@/assets/car-sedan-1.jpg";

export type CarCardData = {
  _id: string;
  slug: string;
  make: string;
  model: string;
  variant: string | null;
  year: number;
  price_inr: number;
  original_price?: number | null;
  price_negotiable: boolean;
  km: number;
  fuel_type: string;
  transmission: string;
  body_type: string;
  color: string;
  reg_state?: string | null;
  status: string;
  featured: boolean;
  cover_url: string | null;
};

export interface EmiSettings {
  emiDownPaymentPct: number;
  emiAnnualRatePct: number;
  emiTenureMonths: number;
}

export function CarCard({
  car,
  settings: passedSettings,
  className = "",
}: {
  car: CarCardData;
  settings?: EmiSettings;
  className?: string;
}) {
  const title = `${car.year} ${car.make} ${car.model}`;
  const queriedSettings = useQuery(api.settings.get, passedSettings ? "skip" : {});
  const settings = passedSettings ?? queriedSettings;
  const emi = settings
    ? calculateEMI(
        car.price_inr,
        settings.emiDownPaymentPct,
        settings.emiAnnualRatePct,
        settings.emiTenureMonths,
      )
    : 0;
  const [imgSrc, setImgSrc] = useState<string>(car.cover_url || fallbackCarImg);

  useEffect(() => {
    setImgSrc(car.cover_url || fallbackCarImg);
  }, [car.cover_url]);

  const specParts = [
    car.year,
    formatKm(car.km),
    car.fuel_type,
    car.transmission,
    car.reg_state ? car.reg_state.toUpperCase() : null,
  ].filter(Boolean);

  return (
    <Link
      to="/inventory/$slug"
      params={{ slug: car.slug }}
      className={`group flex h-full flex-col rounded-xl overflow-hidden border border-border/80 bg-surface transition-all duration-300 hover:border-gold-ui/60 hover:shadow-lg ${className}`}
    >
      {/* 1. Media header (locked 4:3 aspect ratio) */}
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-background">
        <img
          src={imgSrc}
          alt={`${title}${car.variant ? ` ${car.variant}` : ""}`}
          loading="lazy"
          width={800}
          height={600}
          onError={() => setImgSrc(fallbackCarImg)}
          className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />

        {/* On-image status / featured badge top-left */}
        {car.status !== "available" ? (
          <div className="absolute left-3 top-3 z-10 rounded-md bg-black/80 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
            {car.status}
          </div>
        ) : car.featured ? (
          <div className="absolute left-3 top-3 z-10 rounded-md bg-black/75 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
            Featured
          </div>
        ) : null}

        {/* On-image price pill bottom-right */}
        <div className="tabular absolute bottom-3 right-3 z-10 rounded-md bg-black/85 px-3 py-1.5 text-xs sm:text-sm font-bold text-white shadow-sm">
          {formatINR(car.price_inr)}
          {car.price_negotiable && (
            <span className="ml-1.5 text-[10px] font-medium text-white/80">· Neg.</span>
          )}
        </div>
      </div>

      {/* 2. Uniform card body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="min-w-0">
          <div className="font-display text-xl font-semibold text-text-primary truncate leading-snug">
            {car.make} {car.model}
          </div>
          <div className="mt-0.5 min-h-[1.25rem] text-xs font-medium text-text-secondary truncate">
            {car.variant || `${car.year} ${car.body_type}`}
          </div>
        </div>

        {/* Compact spec line */}
        <div className="mt-2.5 text-xs text-text-secondary truncate">
          <span className="tabular">{car.year}</span>
          {" · "}
          <span className="tabular">{formatKm(car.km)}</span>
          {" · "}
          <span className="capitalize">{car.fuel_type}</span>
          {" · "}
          <span className="capitalize">{car.transmission}</span>
          {car.reg_state ? ` · ${car.reg_state.toUpperCase()}` : ""}
        </div>

        {/* Footer pushed evenly to bottom */}
        <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-border/50 text-xs">
          {emi > 0 ? (
            <span className="tabular text-text-tertiary truncate">
              EMI <span className="font-semibold text-text-secondary">{formatINR(emi)}/mo</span>
            </span>
          ) : (
            <span className="text-text-tertiary">150-pt certified</span>
          )}
          <span className="shrink-0 font-semibold text-gold-ui transition-transform duration-200 group-hover:translate-x-0.5 flex items-center gap-1">
            View details <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
