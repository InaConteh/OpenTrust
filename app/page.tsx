import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-6 bg-gradient-to-b from-white to-[#e8f5eb] px-6 pb-24 pt-10">
      <div>
        <p className="font-display text-3xl font-extrabold text-brand-navy">
          OpenTrust
        </p>
        <p className="mt-2 text-sm text-black/70">
          Social commerce with a 10-day float, DeFi-subsidized prices, and BNPL for
          MSMEs in Sierra Leone.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <Link
          href="/login"
          className="btn-cta flex items-center justify-center rounded-2xl py-4 text-center text-base"
        >
          Start with phone &amp; SMS OTP
        </Link>
        <Link
          href="/marketplace"
          className="flex items-center justify-center rounded-2xl border-2 border-brand-navy py-4 text-center text-base font-semibold text-brand-navy"
        >
          Browse marketplace
        </Link>
      </div>
      <p className="text-center text-xs text-black/50">
        PWA · Convex · Ollama · BharatMLStack · BSL sandbox
      </p>
    </main>
  );
}
