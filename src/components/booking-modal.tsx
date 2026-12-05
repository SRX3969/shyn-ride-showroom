import { useEffect, useId, useRef, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import {
  Calendar,
  Clock,
  X,
  CheckCircle,
  Car,
  User,
  Phone,
  Mail,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { getWhatsAppUrl, COMPANY_PHONE_INTL } from "../lib/whatsapp";
import { OtpVerificationModal } from "./otp-verification-modal";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  carId?: Id<"cars">;
  carTitle?: string;
}

export function BookingModal({ isOpen, onClose, carId, carTitle }: BookingModalProps) {
  const createBooking = useMutation(api.bookings.create);
  const logAnalytics = useMutation(api.analytics.logEvent);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const dateId = useId();
  const slotId = useId();
  const nameId = useId();
  const phoneId = useId();
  const emailId = useId();
  const notesId = useId();

  const [bookingType, setBookingType] = useState<"test_drive" | "home_visit" | "vehicle_hold">(
    "test_drive",
  );
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredSlot, setPreferredSlot] = useState("Morning (10 AM - 1 PM)");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      if (isOpen) onClose();
    };
    dialog.addEventListener("close", handleClose);

    // Fallback for browsers without <dialog closedby="any">
    let cleanupOutside: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
        );
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e) && !showOtpModal) {
          dialog.close();
        }
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      cleanupOutside = () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      if (cleanupOutside) cleanupOutside();
    };
  }, [isOpen, onClose, showOtpModal]);

  const handlePreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (honeypot) return;

    if (!name.trim() || !phone.trim() || !preferredDate) {
      setValidationError("Please fill in all required fields.");
      return;
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length !== 10 || !/^[6-9]/.test(cleanPhone)) {
      setValidationError(
        "Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.",
      );
      return;
    }

    if (/^(\d)\1{9}$/.test(cleanPhone)) {
      setValidationError("Please enter a valid mobile number.");
      return;
    }

    if (!email || email.trim() === "") {
      setValidationError("Please enter your email address to receive your verification OTP code.");
      return;
    }

    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(email.trim())) {
      setValidationError("Please enter a valid email address.");
      return;
    }

    setShowOtpModal(true);
  };

  const handleFinalSubmit = async () => {
    setShowOtpModal(false);
    setLoading(true);
    try {
      await createBooking({
        car_id: carId,
        car_title: carTitle,
        name,
        phone,
        email: email || undefined,
        booking_type: bookingType,
        preferred_date: preferredDate,
        preferred_slot: preferredSlot,
        notes: notes.trim() || undefined,
      });

      await logAnalytics({
        event_type: "booking_click",
        car_id: carId,
        metadata: `${bookingType}:${name}`,
      });

      setSuccess(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Booking submission failed.";
      setValidationError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppRedirect = () => {
    const waUrl = getWhatsAppUrl("booking", {
      carTitle: carTitle || "vehicle",
      date: preferredDate,
    });
    window.open(waUrl, "_blank", "noopener,noreferrer");
    onClose();
  };

  return (
    <>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...({ closedby: showOtpModal ? "none" : "any" } as Record<string, string>)}
        className="m-auto w-[calc(100%-1.5rem)] max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl border border-border bg-surface p-0 text-text-primary shadow-2xl"
      >
        <div className="relative p-5 sm:p-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-background hover:text-text-primary"
          >
            <X className="h-5 w-5" />
          </button>

          {!success ? (
            <div>
              <div className="flex items-center gap-3 pr-10">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-ui/15 text-gold-ui">
                  <Car className="h-5 w-5" />
                </div>
                <div>
                  <h1
                    id={titleId}
                    className="font-display text-2xl font-semibold text-text-primary leading-tight"
                  >
                    Schedule Private Viewing
                  </h1>
                  <p className="text-xs text-text-secondary mt-0.5">
                    {carTitle || "SHYN RIDE Showroom Experience"}
                  </p>
                </div>
              </div>

              {validationError && (
                <div
                  role="alert"
                  className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center gap-2 text-red-500 text-xs"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}

              <form onSubmit={handlePreSubmit} className="mt-5 space-y-4">
                <input
                  type="text"
                  name="b_website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />

                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary block">
                    Experience Type
                  </span>
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { id: "test_drive", label: "Showroom Drive" },
                      { id: "home_visit", label: "Home Visit" },
                      { id: "vehicle_hold", label: "Hold Vehicle" },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          setBookingType(item.id as "test_drive" | "home_visit" | "vehicle_hold")
                        }
                        className={`rounded-lg py-2.5 px-3 text-xs font-semibold transition-colors min-h-[44px] ${
                          bookingType === item.id
                            ? "bg-gold-ui text-primary-foreground"
                            : "border border-border bg-background text-text-secondary hover:border-gold-ui/60 hover:text-text-primary"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={dateId}
                      className="text-xs font-semibold text-text-secondary flex items-center gap-1.5"
                    >
                      <Calendar className="h-3.5 w-3.5 text-gold-ui" /> Preferred Date *
                    </label>
                    <input
                      id={dateId}
                      type="date"
                      required
                      min={new Date().toISOString().split("T")[0]}
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-base sm:text-sm text-text-primary focus:border-gold-ui focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={slotId}
                      className="text-xs font-semibold text-text-secondary flex items-center gap-1.5"
                    >
                      <Clock className="h-3.5 w-3.5 text-gold-ui" /> Time Slot
                    </label>
                    <select
                      id={slotId}
                      value={preferredSlot}
                      onChange={(e) => setPreferredSlot(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-base sm:text-sm text-text-primary focus:border-gold-ui focus:outline-none"
                    >
                      <option>Morning (10 AM - 1 PM)</option>
                      <option>Afternoon (1 PM - 4 PM)</option>
                      <option>Evening (4 PM - 7 PM)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3 pt-1">
                  <div>
                    <label
                      htmlFor={nameId}
                      className="text-xs font-semibold text-text-secondary flex items-center gap-1.5"
                    >
                      <User className="h-3.5 w-3.5 text-gold-ui" /> Full Name *
                    </label>
                    <input
                      id={nameId}
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-base sm:text-sm text-text-primary focus:border-gold-ui focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={phoneId}
                        className="text-xs font-semibold text-text-secondary flex items-center gap-1.5"
                      >
                        <Phone className="h-3.5 w-3.5 text-gold-ui" /> Mobile Number *
                      </label>
                      <input
                        id={phoneId}
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        required
                        placeholder="98XXXXXXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-base sm:text-sm text-text-primary focus:border-gold-ui focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={emailId}
                        className="text-xs font-semibold text-text-secondary flex items-center gap-1.5"
                      >
                        <Mail className="h-3.5 w-3.5 text-gold-ui" /> Email Address *
                      </label>
                      <input
                        id={emailId}
                        type="email"
                        autoComplete="email"
                        required
                        placeholder="you@domain.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-base sm:text-sm text-text-primary focus:border-gold-ui focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor={notesId}
                      className="text-xs font-semibold text-text-secondary block"
                    >
                      Address / Notes (optional)
                    </label>
                    <input
                      id={notesId}
                      type="text"
                      placeholder="Preferred location for home visit or special requests"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-base sm:text-sm text-text-primary focus:border-gold-ui focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-gold-ui py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 min-h-[48px]"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {loading ? "Processing Booking..." : "Verify OTP & Complete Booking"}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="py-6 text-center">
              <CheckCircle className="mx-auto h-12 w-12 text-emerald-500" />
              <h1
                id={titleId}
                className="mt-4 font-display text-2xl font-semibold text-text-primary"
              >
                Booking Confirmed
              </h1>
              <p className="mt-2 text-sm text-text-secondary">
                Thank you, {name}. Our concierge will reach out from{" "}
                <span className="font-semibold text-text-primary tabular">
                  {COMPANY_PHONE_INTL}
                </span>{" "}
                shortly.
              </p>
              <div className="mt-6 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={handleWhatsAppRedirect}
                  className="w-full rounded-lg bg-[#1F9E4E] py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 min-h-[44px]"
                >
                  Confirm on WhatsApp
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full rounded-lg border border-border bg-background py-2.5 text-sm font-medium text-text-secondary hover:text-text-primary min-h-[44px]"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </dialog>

      <OtpVerificationModal
        isOpen={showOtpModal}
        onClose={() => setShowOtpModal(false)}
        contact={phone}
        contactType="phone"
        email={email}
        onVerified={handleFinalSubmit}
        title="Verify Contact Details"
      />
    </>
  );
}
