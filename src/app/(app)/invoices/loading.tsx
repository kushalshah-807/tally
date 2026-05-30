export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse">
      <div className="mb-7 flex items-end justify-between">
        <div className="space-y-2">
          <div className="bg-line/60 h-3.5 w-16 rounded" />
          <div className="bg-line/60 h-8 w-32 rounded" />
        </div>
        <div className="bg-line/60 h-10 w-28 rounded-lg" />
      </div>

      <div className="mb-5 flex gap-3">
        <div className="bg-line/60 h-9 w-56 rounded-lg" />
        <div className="flex gap-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-line/60 h-8 w-16 rounded-full" />
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
        <div className="border-b border-line px-6 py-3">
          <div className="bg-line/60 h-3 w-48 rounded" />
        </div>
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="flex items-center gap-4 border-b border-line px-6 py-4 last:border-0"
          >
            <div className="bg-line/60 h-3.5 w-16 rounded" />
            <div className="flex-1 space-y-1.5">
              <div className="bg-line/60 h-3.5 w-36 rounded" />
              <div className="bg-line/40 h-3 w-24 rounded" />
            </div>
            <div className="bg-line/60 h-3.5 w-20 rounded" />
            <div className="bg-line/60 h-6 w-16 rounded-full" />
            <div className="bg-line/60 h-3.5 w-16 rounded" />
          </div>
        ))}
      </div>
    </div>
  );

}

