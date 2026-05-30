import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="font-display text-6xl tracking-tight text-accent">404</p>
        <h1 className="mt-3 font-display text-2xl">This page slipped away</h1>
        <p className="mt-2 text-sm text-muted">
          The invoice or page you&rsquo;re after isn&rsquo;t here.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-block rounded-lg bg-ink px-4 py-2 text-sm font-medium text-paper"
        >
          Back to overview
        </Link>
      </div>
    </div>
  );
}
