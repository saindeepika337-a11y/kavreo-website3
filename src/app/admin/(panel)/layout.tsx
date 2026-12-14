import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";
import { adminTables } from "@/lib/admin-config";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user, role } = await requireAdmin();
  const links = [["/admin", "Overview"], ["/admin/leads", "Leads (CRM)"], ...Object.entries(adminTables).map(([k, c]) => [`/admin/${k}`, c.nav]), ["/admin/media", "Media"], ["/admin/analytics", "Analytics"], ["/admin/settings", "Settings"], ["/admin/logs", "Activity logs"]];
  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-white/10 bg-navy-800 p-4 md:min-h-screen md:w-60 md:border-b-0 md:border-r">
        <p className="font-display text-lg font-bold">Kavreo Admin</p>
        <p className="mb-4 text-xs text-paper/50">{user.email} ({role})</p>
        <nav aria-label="Admin" className="flex flex-wrap gap-1 md:flex-col">{links.map(([h, l]) => <Link key={h} href={h} className="rounded-lg px-3 py-2 text-sm hover:bg-white/10">{l}</Link>)}</nav>
        <div className="mt-4 flex gap-3 text-sm"><Link href="/" target="_blank" className="text-lime">View site</Link><form action={logout}><button className="text-paper/60 hover:text-white">Log out</button></form></div>
      </aside>
      <div className="flex-1 p-5 sm:p-8">{children}</div>
    </div>
  );
}
