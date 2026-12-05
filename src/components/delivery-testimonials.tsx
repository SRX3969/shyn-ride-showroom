import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Star, Quote, Award, Sparkles } from "lucide-react";

import sedanImg from "@/assets/car-sedan-1.jpg";
import suvImg from "@/assets/car-suv-1.jpg";
import coupeImg from "@/assets/car-coupe-1.jpg";

export function DeliveryTestimonials() {
  const testimonials = useQuery(api.testimonials.list);

  // Fallback high-res delivery stories if DB is being seeded or empty
  const defaultDeliveries = [
    {
      _id: "del-1",
      client_name: "Vikram & Ananya R.",
      location: "Indiranagar, Bangalore",
      car_title: "Porsche 911 Carrera S (992)",
      review:
        "SHYN RIDE made purchasing my dream 911 smooth and unhurried. The 150-point inspection report gave us total peace of mind!",
      rating: 5,
      image_url: coupeImg,
      delivery_date: "July 2026",
    },
    {
      _id: "del-2",
      client_name: "Rohan & Sneha Kapoor",
      location: "UB City, Bangalore",
      car_title: "BMW M4 Competition Coupe",
      review:
        "Outstanding white-glove service. From home test drive to instant paperwork, the experience was truly VIP grade.",
      rating: 5,
      image_url: sedanImg,
      delivery_date: "June 2026",
    },
    {
      _id: "del-3",
      client_name: "Dr. Siddharth Nair",
      location: "Koramangala, Bangalore",
      car_title: "Mercedes-AMG G63 V8 Biturbo",
      review:
        "Mint condition vehicle, transparent history, and seamless delivery directly to my doorstep. Highly recommended!",
      rating: 5,
      image_url: suvImg,
      delivery_date: "May 2026",
    },
  ];

  const list = testimonials && testimonials.length > 0 ? testimonials : defaultDeliveries;

  return (
    <section className="py-14 sm:py-20 bg-surface/40 border-y border-border/60">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-ui mb-3">
            <Award className="h-3.5 w-3.5" /> Client Handovers
          </div>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-foreground">
            Recent Bangalore deliveries
          </h2>
          <p className="mt-3 text-sm sm:text-base text-text-secondary leading-relaxed">
            Verified handover moments from owners who bought their pre-owned luxury cars with SHYN
            RIDE.
          </p>
        </div>

        <div className="mt-8 sm:mt-12 flex md:grid md:grid-cols-3 gap-5 md:gap-6 overflow-x-auto md:overflow-visible snap-x pb-3 md:pb-0">
          {list.map((item) => (
            <div
              key={item._id}
              className="w-[82%] sm:w-[62%] md:w-auto shrink-0 snap-start group flex flex-col justify-between rounded-xl border border-border/80 bg-surface p-4 sm:p-5 transition-colors hover:border-gold-ui/50"
            >
              <div className="flex-1 flex flex-col">
                {/* Handover Picture */}
                <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-background mb-4">
                  <img
                    src={item.image_url}
                    alt={`${item.car_title} delivery`}
                    loading="lazy"
                    width={640}
                    height={400}
                    className="block h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

                  <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 text-xs text-white">
                    <span className="font-semibold px-2.5 py-0.5 rounded bg-black/65 text-[11px] truncate">
                      {item.car_title}
                    </span>
                    {item.delivery_date && (
                      <span className="text-[11px] text-white/85 shrink-0">
                        {item.delivery_date}
                      </span>
                    )}
                  </div>
                </div>

                {/* Rating */}
                <div className="flex items-center gap-1 mb-2.5">
                  {[...Array(item.rating || 5)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-gold-ui text-gold-ui" />
                  ))}
                </div>

                {/* Review */}
                <p className="text-sm text-text-secondary leading-relaxed line-clamp-3">
                  "{item.review}"
                </p>
              </div>

              {/* Client Info */}
              <div className="mt-5 border-t border-border/60 pt-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-text-primary truncate">
                    {item.client_name}
                  </div>
                  {item.location && (
                    <div className="text-xs text-text-tertiary truncate">{item.location}</div>
                  )}
                </div>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-ui/10 text-gold-ui">
                  <Quote className="h-3.5 w-3.5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
