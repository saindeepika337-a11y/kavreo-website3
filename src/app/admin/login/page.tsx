import type { Metadata } from "next";
import { login } from "../actions";
import { hasSupabase } from "@/lib/supabase/public";
export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };
const msgs: Record<string, string> = { "1": "Wrong email or password.", "2": "This account does not have admin access.", "3": "Too many attempts. Try again later." };
export default function Page({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <div className="grid min-h-screen place-items-center px-5">
      <form action={login} className="w-full max-w-sm space-y-4 rounded-2xl border border-white/10 bg-navy-700 p-8">
        <h1 className="font-display text-2xl font-bold">Kavreo Admin</h1>
        {!hasSupabase && <p className="text-sm text-red-400">Supabase is not configured. Add the environment variables first.</p>}
        {searchParams.error && <p role="alert" className="text-sm text-red-400">{msgs[searchParams.error] ?? "Login failed."}</p>}
        <div><label htmlFor="email" className="mb-1 block text-sm">Email</label><input id="email" name="email" type="email" required autoComplete="username" className="w-full rounded-lg border border-white/15 bg-navy px-3 py-2" /></div>
        <div><label htmlFor="password" className="mb-1 block text-sm">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className="w-full rounded-lg border border-white/15 bg-navy px-3 py-2" /></div>
        <button className="w-full rounded-full bg-lime py-2.5 font-semibold text-navy">Sign in</button>
      </form>
    </div>
  );
}
