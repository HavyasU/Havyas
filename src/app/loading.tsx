export default function AppLoading() {
  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-12 lg:px-[72px] py-8 md:py-12 space-y-16 animate-pulse">
      {/* Hero Skeleton */}
      <div className="min-h-[calc(100svh-120px)] flex flex-col justify-between gap-8">
        <div className="space-y-3 max-w-[820px] mx-auto w-full flex flex-col items-center">
          <div className="h-9 sm:h-12 w-4/5 rounded-2xl bg-[var(--bg-section-alt)] border border-[var(--border-color)]" />
          <div className="h-9 sm:h-12 w-3/5 rounded-2xl bg-[var(--bg-section-alt)] border border-[var(--border-color)]" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-6">
          <div className="lg:col-span-4 space-y-4">
            <div className="h-7 w-40 rounded-xl bg-[var(--bg-section-alt)]" />
            <div className="h-4 w-full max-w-[300px] rounded-lg bg-[var(--bg-section-alt)]" />
            <div className="h-4 w-4/5 max-w-[260px] rounded-lg bg-[var(--bg-section-alt)]" />
            <div className="flex gap-3 pt-1">
              <div className="h-11 w-32 rounded-full bg-[var(--bg-section-alt)] border border-[var(--border-color)]" />
              <div className="h-11 w-28 rounded-full bg-[var(--bg-section-alt)] border border-[var(--border-color)]" />
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center">
            <div className="h-[260px] sm:h-[340px] w-[240px] rounded-3xl bg-[var(--bg-section-alt)] border border-[var(--border-color)]" />
          </div>

          <div className="lg:col-span-4 flex flex-col lg:items-end gap-3">
            <div className="h-4 w-44 rounded-lg bg-[var(--bg-section-alt)]" />
            <div className="h-4 w-36 rounded-lg bg-[var(--bg-section-alt)]" />
            <div className="h-4 w-40 rounded-lg bg-[var(--bg-section-alt)]" />
            <div className="flex gap-5 pt-3">
              <div className="h-10 w-14 rounded-xl bg-[var(--bg-section-alt)]" />
              <div className="h-10 w-14 rounded-xl bg-[var(--bg-section-alt)]" />
              <div className="h-10 w-14 rounded-xl bg-[var(--bg-section-alt)]" />
            </div>
          </div>
        </div>

        <div className="hidden md:grid grid-cols-4 gap-6 pt-4 border-t border-[var(--border-color)]">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2 flex flex-col items-center">
              <div className="h-3.5 w-28 rounded bg-[var(--bg-section-alt)]" />
              <div className="h-3 w-36 rounded bg-[var(--bg-section-alt)]" />
            </div>
          ))}
        </div>
      </div>

      {/* Section Skeleton */}
      <div className="space-y-8 pt-8 border-t border-[var(--border-color)]">
        <div className="flex items-center justify-between">
          <div className="h-8 w-48 rounded-xl bg-[var(--bg-section-alt)]" />
          <div className="h-11 w-36 rounded-full bg-[var(--bg-section-alt)] border border-[var(--border-color)]" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-[340px] rounded-[28px] bg-[var(--bg-section-alt)] border border-[var(--border-color)]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
