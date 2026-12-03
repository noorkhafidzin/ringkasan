export default function SummaryLoading() {
  return (
    <>
      {/* Top bar skeleton */}
      <div className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-gray-200/90 bg-white px-3.5 sm:px-4 dark:border-gray-800 dark:bg-gray-950">
        <div className="h-8 w-8 shrink-0 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="h-2.5 w-20 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
          <div className="h-3.5 w-3/5 animate-pulse rounded bg-gray-200/80 dark:bg-gray-700" />
        </div>
        <div className="h-8 w-8 shrink-0 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800" />
      </div>

      <div className="mx-auto w-full max-w-2xl p-4">
        {/* Meta card skeleton */}
        <div className="mb-6 rounded-2xl border border-gray-200/90 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
            <div className="h-5 w-28 animate-pulse rounded-md bg-primary-50 dark:bg-primary-950/50" />
            <div className="h-3 w-20 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
          </div>
          <div className="mt-3 flex gap-3">
            <div className="h-3 w-32 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
            <div className="h-3 w-20 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
          </div>
        </div>

        {/* Content skeleton */}
        <div className="space-y-3" aria-hidden="true">
          <div className="h-5 w-2/5 animate-pulse rounded bg-gray-200/80 dark:bg-gray-700" />
          <div className="h-3 w-full animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
          <div className="h-3 w-11/12 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
          <div className="h-3 w-4/5 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
          <div className="pt-3" />
          <div className="h-5 w-1/3 animate-pulse rounded bg-gray-200/80 dark:bg-gray-700" />
          <div className="h-3 w-full animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
          <div className="h-3 w-10/12 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
          <div className="h-24 w-full animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />
          <div className="h-3 w-full animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
          <div className="h-3 w-3/4 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
        </div>
      </div>
      <span className="sr-only">Memuat ringkasan…</span>
    </>
  );
}
