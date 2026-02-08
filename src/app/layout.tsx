import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "Bark-A-Luru",
  description: "Premium pet care marketplace",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className="min-h-screen">
        <header className="sticky top-0 z-50 border-b border-white/10 bg-[rgba(0,8,20,0.72)] backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gold text-ink font-black">
                BA
              </span>
              <div className="leading-tight">
                <div className="font-semibold">Bark-A-Luru</div>
                <div className="text-xs text-white/70">
                  Trusted pet care, bookable in minutes
                </div>
              </div>
            </Link>

            <nav className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-xl px-3 py-2 text-sm text-white/90 hover:bg-white/5"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-xl bg-gold px-3 py-2 text-sm font-semibold text-ink hover:opacity-95"
              >
                Sign up
              </Link>
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>

        <footer className="mt-10 border-t border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-white/70">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>© Bark-A-Luru · Trusted Pet Care</div>
              <div className="flex gap-4">
                <Link href="/how-it-works" className="hover:text-white">
                  How it works
                </Link>
                <Link href="/help" className="hover:text-white">
                  Help
                </Link>
                <Link href="/terms" className="hover:text-white">
                  Terms
                </Link>
                <Link href="/privacy" className="hover:text-white">
                  Privacy
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}