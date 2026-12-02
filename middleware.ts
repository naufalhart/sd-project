// Penjaga cepat: tanpa cookie sesi, /admin langsung diarahkan ke halaman login.
// Validasi sesi yang sebenarnya (cek database) ada di backend/lib/auth.ts -> requireAdmin().
import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin/login")) return NextResponse.next();
  if (!req.cookies.has("sd_admin_session")) {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
