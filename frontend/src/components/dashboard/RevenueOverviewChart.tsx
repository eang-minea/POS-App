"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { HourlyRevenuePoint } from "@/types/dashboard";
import { formatCurrency } from "@/lib/format";

interface RevenueOverviewChartProps {
  data: HourlyRevenuePoint[];
}

export function RevenueOverviewChart({ data }: RevenueOverviewChartProps) {
  const hasSales = data.some((item) => item.amount > 0);

  return (
    <div className="rounded-2xl border border-[#EFE7DC] bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#2B1D16]">
            Revenue overview
          </h2>
          <p className="mt-0.5 text-xs text-[#7A6356]">
            Today&apos;s revenue by hour
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-[#7A6356]">
          <span className="h-2 w-2 rounded-full bg-[#3D261C]" />
          <span>Revenue</span>
        </div>
      </div>

      {!hasSales ? (
        <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[#E6DDD2] bg-[#FAF6F0]/60 text-sm text-[#7A6356]">
          No completed sales recorded for this date yet.
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                vertical={false}
                stroke="#EFE7DC"
                strokeDasharray="0"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                interval={1}
                tick={{ fill: "#7A6356", fontSize: 11 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#7A6356", fontSize: 11 }}
                tickFormatter={(val: number) => `$${val}`}
              />
              <Tooltip
                cursor={{ fill: "#F6F0E6", opacity: 0.6 }}
                contentStyle={{
                  backgroundColor: "#2B1D16",
                  border: "none",
                  borderRadius: "10px",
                  color: "#FFFFFF",
                  fontSize: "12px",
                }}
                labelStyle={{ color: "#E6DDD2", marginBottom: "2px" }}
                formatter={(value) => [
                  formatCurrency(Number(value ?? 0)),
                  "Revenue",
                ]}
              />
              <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={28}>
                {data.map((entry) => (
                  <Cell
                    key={entry.label}
                    fill={entry.is_peak ? "#3D261C" : "#E6DDD2"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}