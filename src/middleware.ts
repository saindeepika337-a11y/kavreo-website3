import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
// First gate: no session, no /admin. Role is re-checked on the server in requireAdmin().
export async function middleware(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isLogin = req.nextUrl.pathname === "/admin/login";
  if (!url || !anon) return isLogin ? NextResponse.next() : NextResponse.redirect(new URL("/admin/login", req.url));
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(url, anon, { cookies: {
    getAll: () => req.cookies.getAll(),
    setAll: (list) => { list.forEach(({ name, value }) => req.cookies.set(name, value)); res = NextResponse.next({ request: req }); list.forEach(({ name, value, options }) => res.cookies.set(name, value, options)); },
  } });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user && !isLogin) return NextResponse.redirect(new URL("/admin/login", req.url));
  return res;
}
export const config = { matcher: ["/admin/:path*"] };
