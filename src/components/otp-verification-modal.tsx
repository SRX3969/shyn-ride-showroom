import { useState, useEffect, useId, useRef, useCallback } from "react";
import { useAction, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { ShieldCheck, X, RefreshCw, AlertCircle, CheckCircle2, KeyRound } from "lucide-react";

interface OtpVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  contact: string;
  contactType: "phone" | "email";
  email?: string;
  onVerified: () => void;
  title?: string;
}

export function OtpVerificationModal({
  isOpen,
  onClose,
  contact,
  contactType,
  email,
  onVerified,
  title = "Verify Contact Number / Email",
}: OtpVerificationModalProps) {
  const sendOtpAction = useAction(api.otp.sendOtp);
  const verifyOtpMutation = useMutation(api.otp.verifyOtp);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const otpFormRef = useRef<HTMLFormElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const headingId = useId();
  const otpInputId = useId();
  const hintId = useId();

  const [otpCode, setOtpCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [timer, setTimer] = useState(60);

  const stopWebOtp = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const startWebOtp = useCallback(async () => {
    if (typeof window === "undefined" || !("OTPCredential" in window) || !navigator.credentials) {
      return;
    }
    stopWebOtp();
    const ac = new AbortController();
    abortControllerRef.current = ac;

    try {
      const otp = (await navigator.credentials.get({
        otp: { transport: ["sms"] },
        signal: ac.signal,
      } as CredentialRequestOptions)) as { code?: string } | null;

      if (otp?.code) {
        setOtpCode(otp.code.replace(/\D/g, "").slice(0, 6));
        otpFormRef.current?.requestSubmit();
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
    }
  }, [stopWebOtp]);

  const handleSendOtp = useCallback(async () => {
    setSending(true);
    setError(null);
    try {
      const res = await sendOtpAction({
        contact,
        type: contactType,
        email: email || undefined,
      });

      if (!res.ok) {
        setError(res.error || "Failed to send OTP code.");
      } else {
        if (res.devCode) {
          setDevCode(res.devCode);
        }
        setTimer(60);
        startWebOtp();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error sending OTP code.");
    } finally {
      setSending(false);
    }
  }, [contact, contactType, email, sendOtpAction, startWebOtp]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
      stopWebOtp();
    }
  }, [isOpen, stopWebOtp]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      stopWebOtp();
      if (isOpen) onClose();
    };
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [isOpen, onClose, stopWebOtp]);

  useEffect(() => {
    if (isOpen && contact) {
      setOtpCode("");
      setError(null);
      setSuccess(false);
      setDevCode(null);
      setTimer(60);
      handleSendOtp();
    }
    return () => stopWebOtp();
  }, [isOpen, contact, email, handleSendOtp, stopWebOtp]);

  useEffect(() => {
    if (!isOpen || timer <= 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, timer]);

  const triggerVerify = async (codeToVerify: string) => {
    if (loading || success) return;
    stopWebOtp();
    setLoading(true);
    setError(null);
    try {
      const res = await verifyOtpMutation({
        contact,
        code: codeToVerify.trim(),
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          onVerified();
        }, 400);
      } else {
        setError(res.message || "Invalid OTP code.");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Verification error.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim().length !== 6) {
      setError("Please enter the complete 6-digit code.");
      return;
    }
    await triggerVerify(otpCode);
  };

  const handleInputChange = (val: string) => {
    const cleaned = val.replace(/\D/g, "").slice(0, 6);
    setOtpCode(cleaned);
    if (cleaned.length === 6 && !loading && !success) {
      triggerVerify(cleaned);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      className="m-auto w-[calc(100%-1.5rem)] max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl border border-border bg-surface p-0 text-text-primary shadow-2xl"
    >
      <div className="relative p-5 sm:p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close verification dialog"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-background hover:text-text-primary"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4 pr-10">
          <div className="p-2.5 bg-gold-ui/15 rounded-xl text-gold-ui border border-gold-ui/25">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1
              id={headingId}
              className="font-display text-xl font-semibold text-text-primary leading-tight"
            >
              {title}
            </h1>
            <p className="text-xs text-text-secondary mt-0.5">
              Verify your contact details to confirm your request
            </p>
          </div>
        </div>

        <div className="mb-4 p-3 rounded-lg bg-background border border-border text-xs text-text-secondary">
          We sent a 6-digit verification code to{" "}
          <span className="font-mono font-semibold text-gold-ui">{contact}</span>
          {email && email !== contact && (
            <>
              {" "}
              and <span className="font-mono font-semibold text-gold-ui break-all">{email}</span>
            </>
          )}
          .
        </div>

        {devCode && (
          <div className="mb-4 p-2.5 rounded-lg bg-gold-ui/10 border border-gold-ui/30 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-gold-ui">
              <KeyRound className="w-4 h-4 shrink-0" />
              <span>
                Test OTP:{" "}
                <strong className="font-mono text-sm tracking-widest text-text-primary">
                  {devCode}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setOtpCode(devCode);
                triggerVerify(devCode);
              }}
              className="px-2.5 py-1.5 bg-gold-ui text-primary-foreground font-semibold rounded text-xs hover:opacity-90 transition-opacity shrink-0"
            >
              Auto-fill
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center gap-2 text-red-500 text-xs"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="py-6 text-center text-emerald-500 flex flex-col items-center gap-2">
            <CheckCircle2 className="w-11 h-11" />
            <p className="font-semibold text-sm">Verified Successfully</p>
          </div>
        ) : (
          <form ref={otpFormRef} onSubmit={handleVerify} className="space-y-4">
            <div>
              <label
                htmlFor={otpInputId}
                className="block text-xs font-semibold text-text-primary mb-1"
              >
                Verification Code
              </label>
              <p id={hintId} className="text-xs text-text-tertiary mb-2.5">
                Enter the 6-digit code sent to your phone or email.
              </p>
              <input
                id={otpInputId}
                name="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                maxLength={6}
                required
                aria-describedby={hintId}
                value={otpCode}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="••••••"
                className="w-full min-h-[48px] text-center tracking-[0.35em] font-mono text-xl py-2.5 px-3 rounded-lg bg-background border border-border text-text-primary focus:outline-none focus:border-gold-ui transition-colors"
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={loading || otpCode.length !== 6}
              className="w-full min-h-[48px] py-3 bg-gold-ui hover:opacity-90 text-primary-foreground font-semibold text-sm rounded-lg transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                "Verify & Submit"
              )}
            </button>

            <div className="text-center pt-1">
              {timer > 0 ? (
                <span className="text-xs text-text-tertiary">
                  Resend code in <strong className="text-text-secondary tabular">{timer}s</strong>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={sending}
                  className="text-xs text-gold-ui hover:underline font-semibold inline-flex items-center justify-center gap-1.5 py-1"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${sending ? "animate-spin" : ""}`} />
                  Resend OTP Code
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
