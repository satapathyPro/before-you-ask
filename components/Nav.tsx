import Link from "next/link";

export default function Nav({ current }: { current: "home" | "alerts" | "user" }) {
  const linkClass = (active: boolean) =>
    `px-2.5 py-1 text-xs font-medium tracking-wide transition-colors ${
      active ? "text-white" : "text-white/50 hover:text-white"
    }`;
  return (
    <nav className="inline-flex items-center gap-1 rounded-full border border-[#ffffff10] bg-white/[0.02] p-0.5">
      <Link href="/" className={linkClass(current === "home")}>
        Home
      </Link>
      <span aria-hidden className="h-3 w-px bg-[#ffffff15]" />
      <Link href="/alerts" className={linkClass(current === "alerts")}>
        Alerts
      </Link>
    </nav>
  );
}
