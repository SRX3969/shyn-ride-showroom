import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X, Phone, Mail, Sun, Moon, ArrowRight } from "lucide-react";
import { useTheme } from "./theme-provider";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { COMPANY_EMAIL, COMPANY_PHONE_INTL } from "@/lib/whatsapp";

function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
      className="relative flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
      aria-label="Toggle color theme"
    >
      <Sun className="h-4.5 w-4.5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-4.5 w-4.5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
    </button>
  );
}

const NAV_LINKS = [
  { to: "/inventory" as const, label: "Inventory" },
  { to: "/sell-your-car" as const, label: "Sell Your Car" },
  { to: "/about" as const, label: "About" },
  { to: "/faqs" as const, label: "FAQs" },
  { to: "/contact" as const, label: "Contact" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-border transition-shadow duration-200 ${
          scrolled ? "shadow-sm" : ""
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3">
          <Link
            to="/"
            className="font-display text-2xl font-semibold tracking-tight transition-opacity hover:opacity-85 min-h-[44px] flex items-center"
            onClick={() => setMobileOpen(false)}
          >
            SHYN <span className="ml-1.5 text-gold-display">RIDE</span>
          </Link>

          {/* Desktop nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm text-muted-foreground md:flex"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="nav-link py-2 font-medium transition-colors hover:text-foreground"
                activeProps={{ className: "text-foreground font-semibold" }}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link
              to="/inventory"
              className="hidden rounded-md bg-gold-ui px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 md:inline-flex items-center"
            >
              View Inventory
            </Link>

            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="relative z-50 flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-md transition-colors hover:bg-background md:hidden"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              <div className="relative h-5 w-5">
                <Menu
                  className={`absolute inset-0 h-5 w-5 transition-all duration-200 ${
                    mobileOpen ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
                  }`}
                />
                <X
                  className={`absolute inset-0 h-5 w-5 transition-all duration-200 ${
                    mobileOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"
                  }`}
                />
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile overlay */}
      <div
        id="mobile-nav-drawer"
        aria-hidden={!mobileOpen}
        className={`fixed inset-0 z-40 bg-surface transition-opacity duration-250 md:hidden ${
          mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex h-full flex-col justify-between px-6 pt-24 pb-10 overflow-y-auto">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            {[{ to: "/" as const, label: "Home" }, ...NAV_LINKS].map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="font-display text-3xl text-foreground transition-colors hover:text-gold-ui py-2.5 min-h-[48px] flex items-center justify-between border-b border-border/50"
                activeProps={{ className: "text-gold-ui" }}
              >
                <span>{link.label}</span>
                <ArrowRight className="h-4 w-4 text-text-tertiary" />
              </Link>
            ))}
          </nav>

          <div className="pt-8 space-y-4">
            <Link
              to="/inventory"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gold-ui px-6 py-3.5 text-sm font-semibold text-primary-foreground"
            >
              Explore Available Cars
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export function Footer() {
  const settings = useQuery(api.settings.get);
  const phoneDisplay = settings?.phone || COMPANY_PHONE_INTL;
  const phoneHref = `tel:${phoneDisplay.replace(/\s+/g, "")}`;
  const emailDisplay = settings?.email || COMPANY_EMAIL;
  const emailHref = `mailto:${emailDisplay}`;

  return (
    <footer className="border-t border-border bg-surface/60">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-14 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <div className="font-display text-2xl font-semibold">
            SHYN <span className="text-gold-display">RIDE</span>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-text-secondary">
            A curated pre-owned luxury car showroom in Indiranagar, Bangalore. Certified,
            transparent, and unhurried.
          </p>
          <div className="mt-5 flex items-center gap-3">
            <a
              href={phoneHref}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-text-secondary transition-colors hover:border-gold-ui hover:text-gold-ui"
              aria-label={`Call ${phoneDisplay}`}
            >
              <Phone className="h-4 w-4" />
            </a>
            <a
              href={emailHref}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-text-secondary transition-colors hover:border-gold-ui hover:text-gold-ui"
              aria-label={`Email ${emailDisplay}`}
            >
              <Mail className="h-4 w-4" />
            </a>
          </div>
        </div>
        <div>
          <div className="text-sm font-semibold text-text-primary">Explore</div>
          <ul className="mt-4 space-y-2.5 text-sm text-text-secondary">
            {NAV_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="transition-colors hover:text-foreground">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="text-sm font-semibold text-text-primary">Visit</div>
          <ul className="mt-4 space-y-2.5 text-sm text-text-secondary">
            {settings?.address ? (
              settings.address.split("\n").map((line, i) => <li key={`addr-${i}`}>{line}</li>)
            ) : (
              <li>Indiranagar, Bangalore, Karnataka</li>
            )}
            {settings?.workingHours ? (
              settings.workingHours.split("\n").map((line, i) => <li key={`hour-${i}`}>{line}</li>)
            ) : (
              <>
                <li>Mon – Sat: 10:00 AM – 8:00 PM</li>
                <li>Sunday by appointment</li>
              </>
            )}
          </ul>
        </div>
        <div>
          <div className="text-sm font-semibold text-text-primary">Reach us</div>
          <ul className="mt-4 space-y-2.5 text-sm text-text-secondary">
            <li>
              <a href={emailHref} className="break-all hover:text-gold-ui transition-colors">
                {emailDisplay}
              </a>
            </li>
            <li>
              <a href={phoneHref} className="tabular hover:text-gold-ui transition-colors">
                {phoneDisplay}
              </a>
            </li>
            <li>
              <Link to="/contact" className="transition-colors hover:text-foreground">
                Schedule a showroom visit
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-text-tertiary sm:flex-row">
          <span>© {new Date().getFullYear()} SHYN RIDE. All rights reserved.</span>
          <span>Indiranagar · Bangalore</span>
        </div>
      </div>
    </footer>
  );
}
