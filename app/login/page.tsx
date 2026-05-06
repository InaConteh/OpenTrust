"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import { setStoredUserId } from "@/lib/user-storage";
import { KrioAssistant } from "@/components/KrioAssistant";
import { AppFooter } from "@/components/AppFooter";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const sendOtp = useMutation(api.auth.sendOtp);
  const verifyOtp = useMutation(api.auth.verifyOtp);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col bg-[#002147] px-5 pb-28 pt-10 text-white">
      <p className="font-display text-2xl font-bold text-white">Kushio!</p>
      <p className="mt-1 text-sm text-white/80">
        Build your business today — phone login (Meesho-style default).
      </p>

      <div className="mt-8 space-y-4">
        {step === "phone" ? (
          <>
            <label className="block text-xs font-medium text-white/70">
              Mobile number
            </label>
            <input
              className="w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-lg text-white outline-none ring-brand-gold/40 focus:ring-2"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+232…"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <button
              type="button"
              disabled={loading || phone.length < 6}
              className="btn-cta w-full rounded-2xl py-4 text-base font-semibold disabled:opacity-40"
              onClick={async () => {
                setError(null);
                setLoading(true);
                try {
                  await sendOtp({ phone });
                  setStep("otp");
                } catch (e) {
                  setError(e instanceof Error ? e.message : "send_failed");
                } finally {
                  setLoading(false);
                }
              }}
            >
              Send SMS OTP
            </button>
          </>
        ) : (
          <>
            <label className="block text-xs font-medium text-white/70">
              SMS code (dev: 000000)
            </label>
            <input
              className="w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-lg tracking-widest text-white outline-none ring-brand-gold/40 focus:ring-2"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="••••••"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <button
              type="button"
              disabled={loading || code.length < 4}
              className="btn-cta w-full rounded-2xl py-4 text-base font-semibold disabled:opacity-40"
              onClick={async () => {
                setError(null);
                setLoading(true);
                try {
                  const res = await verifyOtp({ phone, code });
                  if (!res.ok) {
                    setError(res.error);
                    return;
                  }
                  setStoredUserId(res.userId);
                  router.push("/marketplace");
                } catch (e) {
                  setError(e instanceof Error ? e.message : "verify_failed");
                } finally {
                  setLoading(false);
                }
              }}
            >
              Verify &amp; continue
            </button>
            <button
              type="button"
              className="w-full text-sm text-white/70 underline"
              onClick={() => setStep("phone")}
            >
              Change number
            </button>
          </>
        )}
        {error ? (
          <p className="text-sm text-red-200" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      <p className="mt-auto pt-8 text-center text-xs text-white/55">
        Deep hook: NIN + MOSIP only when you apply for BNPL on the Credit page.{" "}
        <Link href="/credit" className="text-brand-gold underline">
          Credit
        </Link>
      </p>
      <AppFooter />
      <KrioAssistant />
    </div>
  );
}
