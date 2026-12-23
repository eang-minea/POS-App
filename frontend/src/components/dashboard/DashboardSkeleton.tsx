export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-32 rounded-2xl border border-[#EFE7DC] bg-white p-6"
          >
            <div className="h-3.5 w-24 rounded bg-[#EFE7DC]" />
            <div className="mt-4 h-8 w-32 rounded bg-[#E6DDD2]" />
            <div className="mt-3 h-3 w-28 rounded bg-[#F3ECE3]" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="h-80 rounded-2xl border border-[#EFE7DC] bg-white lg:col-span-2" />
        <div className="h-80 rounded-2xl border border-[#EFE7DC] bg-white" />
      </div>

      <div className="h-64 rounded-2xl border border-[#EFE7DC] bg-white" />
    </div>
  );
}