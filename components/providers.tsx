"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import type { ReactNode } from "react";

const url = process.env.NEXT_PUBLIC_CONVEX_URL;
const convex = url ? new ConvexReactClient(url) : null;

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  if (!convex) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#002147] p-6 text-center text-sm text-white">
        <p>
          Set <code className="text-brand-gold">NEXT_PUBLIC_CONVEX_URL</code> from{" "}
          <code className="text-brand-gold">npx convex dev</code>, then restart Next.js.
        </p>
      </div>
    );
  }
  return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}
