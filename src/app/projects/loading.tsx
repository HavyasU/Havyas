export default function ProjectsLoading() {
  return (
    <div className="max-w-[1200px] mx-auto px-6 md:px-12 lg:px-[72px] py-12 md:py-16 space-y-12 animate-pulse">
      <div className="h-4 w-32 rounded bg-[var(--bg-section-alt)]" />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-[var(--border-color)]">
        <div className="space-y-3">
          <div className="h-12 w-60 rounded-2xl bg-[var(--bg-section-alt)]" />
          <div className="h-4 w-80 max-w-full rounded bg-[var(--bg-section-alt)]" />
        </div>
        <div className="flex flex-wrap gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-9 w-24 rounded-full bg-[var(--bg-section-alt)] border border-[var(--border-color)]"
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-[340px] rounded-[28px] bg-[var(--bg-section-alt)] border border-[var(--border-color)]"
          />
        ))}
      </div>
    </div>
  );
}
