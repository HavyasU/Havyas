export default function ProjectDetailLoading() {
  return (
    <div className="max-w-[1200px] mx-auto px-6 md:px-12 lg:px-[72px] py-12 md:py-16 space-y-14 animate-pulse">
      <div className="h-4 w-36 rounded bg-[var(--bg-section-alt)]" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="h-7 w-28 rounded-full bg-[var(--bg-section-alt)] border border-[var(--border-color)]" />
          <div className="h-12 w-4/5 rounded-2xl bg-[var(--bg-section-alt)]" />
          <div className="h-4 w-full rounded bg-[var(--bg-section-alt)]" />
          <div className="h-4 w-3/4 rounded bg-[var(--bg-section-alt)]" />
          <div className="flex gap-3 pt-2">
            <div className="h-11 w-32 rounded-full bg-[var(--bg-section-alt)]" />
            <div className="h-11 w-32 rounded-full bg-[var(--bg-section-alt)]" />
          </div>
        </div>
        <div className="lg:col-span-5 aspect-[4/3] rounded-[24px] bg-[var(--bg-section-alt)] border border-[var(--border-color)]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 border-t border-[var(--border-color)] pt-12">
        <div className="lg:col-span-8 space-y-4">
          <div className="h-8 w-56 rounded-xl bg-[var(--bg-section-alt)]" />
          <div className="h-4 w-full rounded bg-[var(--bg-section-alt)]" />
          <div className="h-4 w-11/12 rounded bg-[var(--bg-section-alt)]" />
          <div className="h-4 w-4/5 rounded bg-[var(--bg-section-alt)]" />
        </div>
        <div className="lg:col-span-4">
          <div className="h-[300px] rounded-[24px] bg-[var(--bg-section-alt)] border border-[var(--border-color)]" />
        </div>
      </div>
    </div>
  );
}
