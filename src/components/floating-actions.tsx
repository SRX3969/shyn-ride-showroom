import { useState, useEffect } from "react";
import { ArrowUp, MessageCircle } from "lucide-react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { getWhatsAppUrl } from "../lib/whatsapp";

interface FloatingActionsProps {
  hasStickyBottomBar?: boolean;
  hideWhatsApp?: boolean;
}

export function FloatingActions({ hasStickyBottomBar, hideWhatsApp }: FloatingActionsProps) {
  const [showTop, setShowTop] = useState(false);
  const logAnalytics = useMutation(api.analytics.logEvent);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 450);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleWhatsAppClick = () => {
    try {
      logAnalytics({
        event_type: "whatsapp_click",
        metadata: "floating_widget",
      });
    } catch {
      // ignore analytics errors
    }
  };

  const whatsappUrl = getWhatsAppUrl("general");
  const bottomClass = hasStickyBottomBar
    ? "bottom-20 right-4 sm:bottom-6 sm:right-6"
    : "bottom-4 right-4 sm:bottom-6 sm:right-6";

  if (!showTop && hideWhatsApp) return null;

  return (
    <div
      className={`fixed ${bottomClass} z-30 flex flex-col items-center gap-2.5 transition-all duration-200`}
    >
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
        className={`flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-border bg-surface/95 text-text-secondary shadow-md backdrop-blur-md transition-all duration-200 hover:border-gold-ui hover:text-gold-ui ${
          showTop
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-3 scale-90 opacity-0 pointer-events-none"
        }`}
      >
        <ArrowUp className="h-4 w-4" />
      </button>

      {!hideWhatsApp && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleWhatsAppClick}
          aria-label="Chat on WhatsApp"
          className="flex h-12 w-12 min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-[#1F9E4E] text-white shadow-lg transition-transform duration-200 hover:scale-105"
        >
          <MessageCircle className="h-5 w-5" />
        </a>
      )}
    </div>
  );
}
