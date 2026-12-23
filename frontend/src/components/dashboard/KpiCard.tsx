import { ArrowDownRight, ArrowUpRight } from "lucide-react";

interface KpiCardProps {
  title: string;
  value: string | number;
  trendPct?: number;
  subtext?: string;
}

export function KpiCard({ title, value, trendPct, subtext }: KpiCardProps) {
  const hasTrend = typeof trendPct === "number";
  const isPositive = (trendPct ?? 0) >= 0;

  return (
    <div className="rounded-2xl border border-[#EFE7DC] bg-white p-6 shadow-sm">
      <p className="text-sm font-medium text-[#7A6356]">{title}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-[#2B1D16]">
        {value}
      </p>

      {hasTrend ? (
        <p
          className={`mt-2 flex items-center gap-1 text-xs font-medium ${
            isPositive ? "text-emerald-700" : "text-rose-600"
          }`}
        >
          {isPositive ? (
            <ArrowUpRight className="h-3.5 w-3.5" />
          ) : (
            <ArrowDownRight className="h-3.5 w-3.5" />
          )}
          <span>
            {Math.abs(trendPct).toFixed(1)}% vs yesterday
          </span>
        </p>
      ) : (
        <p className="mt-2 text-xs font-medium text-emerald-700">{subtext}</p>
      )}
    </div>
  );
}