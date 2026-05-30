export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse">
      <div className="mb-7 flex items-end justify-between">
        <div className="space-y-2">
          <div className="bg-line/60 h-3.5 w-12 rounded" />
          <div className="bg-line/60 h-8 w-24 rounded" />
        </div>
        <div className="bg-line/60 h-10 w-28 rounded-lg" />
      </div>

      <div className="mb-6">
        <div className="bg-line/60 h-9 w-80 rounded-lg" />
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <li
            key={i}
            className="rounded-card border border-line bg-surface p-5 shadow-card"
          >
            <div className="flex items-start gap-3">
              <div className="bg-line/60 h-10 w-10 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="bg-line/60 h-3.5 w-32 rounded" />
                <div className="bg-line/40 h-3 w-24 rounded" />
                <div className="bg-line/30 h-3 w-36 rounded" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
