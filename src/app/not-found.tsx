import Link from "next/link";
export default function RootNotFound() {
  return (<main className="grid min-h-screen place-items-center px-6 text-center"><div><p className="font-display text-8xl font-bold text-lime">404</p><h1 className="mt-4 font-display text-3xl font-semibold">Page not found</h1><Link href="/" className="mt-8 inline-block rounded-full bg-lime px-6 py-3 font-semibold text-navy">Back to home</Link></div></main>);
}
