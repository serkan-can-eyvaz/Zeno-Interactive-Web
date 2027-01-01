import Link from 'next/link';
import './globals.css';

/** Global fallback 404 for requests outside the locale segment. */
export default function RootNotFound() {
  return (
    <html lang="en" data-theme="light">
      <body className="flex min-h-dvh items-center justify-center bg-background p-6 font-sans text-text-primary">
        <main className="text-center">
          <p className="font-display text-7xl font-bold text-primary">404</p>
          <h1 className="mt-4 font-display text-2xl font-semibold">Page not found</h1>
          <div className="mt-8 flex justify-center gap-4">
            <Link href="/en" className="btn btn-primary">
              English
            </Link>
            <Link href="/tr" className="btn btn-secondary">
              Türkçe
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
