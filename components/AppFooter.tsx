import Link from "next/link";

const links = [
  { href: "/marketplace", label: "Market" },
  { href: "/credit", label: "Credit" },
  { href: "/device", label: "Device" },
  { href: "/admin", label: "Admin" },
];

export function AppFooter() {
  return (
    <footer className="safe-area-pb sticky bottom-0 border-t border-black/10 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-xl justify-around gap-1 px-2 py-2 text-xs font-semibold text-brand-navy">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="rounded-xl px-3 py-2 hover:bg-black/[0.04]"
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
