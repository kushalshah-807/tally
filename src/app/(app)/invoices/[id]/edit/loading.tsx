export default function Loading() {
  return (
    <div className="mx-auto max-w-2xl animate-pulse">
      <div className="bg-line/60 h-4 w-28 rounded" />
      <div className="bg-line/60 mt-3 h-8 w-40 rounded" />
      <div className="bg-line/40 mt-1 h-4 w-20 rounded" />

      <div className="mt-7 space-y-6">
        <div className="rounded-card border border-line bg-surface p-6 shadow-card">
          <div className="grid gap-5 sm:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-1.5">
                <div className="bg-line/60 h-3.5 w-20 rounded" />
                <div className="bg-line/40 h-10 rounded-lg" />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-card border border-line bg-surface p-6 shadow-card">
          <div className="bg-line/60 h-5 w-24 rounded" />
          <div className="mt-4 space-y-3">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="grid grid-cols-[1fr_4.5rem_6rem_2rem] items-end gap-3"
              >
                <div className="bg-line/40 h-10 rounded-lg" />
                <div className="bg-line/40 h-10 rounded-lg" />
                <div className="bg-line/40 h-10 rounded-lg" />
                <div className="bg-line/40 h-9 w-9 rounded-lg" />
              </div>
            ))}
          </div>
          <div className="mt-6 flex justify-end border-t border-line pt-4">
            <div className="bg-line/60 h-7 w-24 rounded" />
          </div>
        </div>

        <div className="rounded-card border border-line bg-surface p-6 shadow-card">
          <div className="bg-line/60 h-3.5 w-12 rounded" />
          <div className="bg-line/40 mt-1.5 h-20 rounded-lg" />
        </div>

        <div className="flex justify-end gap-3">
          <div className="bg-line/60 h-10 w-20 rounded-lg" />
          <div className="bg-line/60 h-10 w-28 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
