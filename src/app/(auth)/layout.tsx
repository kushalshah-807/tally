export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-paper lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(135deg, #fff 0 1px, transparent 1px 22px)",
          }}
          aria-hidden
        />
        <div className="relative flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-paper font-display text-xl text-ink">
            T
          </span>
          <span className="font-display text-2xl">Tally</span>
        </div>
        <div className="relative max-w-md">
          <p className="font-display text-3xl leading-snug">
            &ldquo;The work is done. This is the part that makes sure you get paid for
            it.&rdquo;
          </p>
          <p className="text-paper/60 mt-5 text-sm">
            Invoicing, aging, and cash-flow - in one quiet place.
          </p>
        </div>
        <div className="text-paper/50 relative flex gap-8 text-sm">
          <span>Track outstanding</span>
          <span>Catch overdue</span>
          <span>Stay calm</span>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm animate-fade-up">{children}</div>
      </div>
    </div>
  );
}
