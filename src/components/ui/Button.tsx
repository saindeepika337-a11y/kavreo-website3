import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export default function Button({ href, children, variant = "lime", className = "" }: { href: string; children: React.ReactNode; variant?: "lime" | "ghost"; className?: string }) {
  const v = variant === "lime" ? "bg-lime text-navy hover:bg-white" : "border border-white/25 text-paper hover:border-lime hover:text-lime";
  return (
    <Link href={href} className={`group inline-flex min-h-12 items-center gap-2 rounded-full px-6 py-3 font-semibold transition-colors ${v} ${className}`}>
      {children}<ArrowUpRight aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </Link>
  );
}
