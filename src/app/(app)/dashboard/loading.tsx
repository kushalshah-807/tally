export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse">
      <div className="bg-line/60 h-9 w-64 rounded" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 rounded-card border border-line bg-surface" />
        ))}
      </div>
      <div className="mt-6 h-80 rounded-card border border-line bg-surface" />
    </div>
  );
}
