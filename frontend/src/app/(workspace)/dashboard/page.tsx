"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Calendar } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ApiError, apiFetch } from "@/lib/api";
import {
  formatCurrency,
  formatLongDate,
  getTodayDateString,
} from "@/lib/format";
import type { ApiResponse } from "@/types/auth";
import type { DashboardData } from "@/types/dashboard";
import { BestSellingProducts } from "@/components/dashboard/BestSellingProducts";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { RecentOrdersTable } from "@/components/dashboard/RecentOrdersTable";
import { RevenueOverviewChart } from "@/components/dashboard/RevenueOverviewChart";
import { KpiCard } from "@/components/dashboard/KpiCard";


export default function DashboardPage() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString);
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const isAuthorized = user?.role === "admin" || user?.role === "manager";

  const fetchDashboard = useCallback(async (date: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await apiFetch<ApiResponse<DashboardData>>(
        `/dashboard?date=${encodeURIComponent(date)}`
      );
      setData(res.data);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Failed to load dashboard data.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthorized) {
      setIsLoading(false);
      return;
    }

    let ignore = false;

    const load = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const res = await apiFetch<ApiResponse<DashboardData>>(
          `/dashboard?date=${encodeURIComponent(selectedDate)}`
        );
        if (!ignore) {
          setData(res.data);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Failed to load dashboard data."
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      ignore = true;
    };
  }, [isAuthorized, selectedDate]);

  if (!isAuthorized) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-[#EFE7DC] bg-white p-8 text-center shadow-sm">
        <h2 className="text-xl font-bold text-[#2B1D16]">
          Dashboard access restricted
        </h2>
        <p className="mt-2 text-sm text-[#7A6356]">
          Only administrators and managers can view store analytics.
        </p>
        <Link
          href="/pos"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#3D261C] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2B1D16]"
        >
          <ArrowUpRight className="h-4 w-4" />
          Open POS
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Greeting + Date Picker + Open POS */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#2B1D16] sm:text-3xl">
            A fresh start to a great day.
          </h2>
          <p className="mt-1 text-sm text-[#7A6356]">
            {formatLongDate(selectedDate)} · Here&apos;s what&apos;s brewing at
            Morning Ritual.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="relative flex items-center rounded-xl border border-[#E6DDD2] bg-white px-3.5 py-2 text-sm font-medium text-[#2B1D16] shadow-sm">
            <Calendar className="mr-2 h-4 w-4 text-[#7A6356]" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) setSelectedDate(e.target.value);
              }}
              className="bg-transparent text-sm font-medium text-[#2B1D16] focus:outline-none"
            />
          </label>

          <Link
            href="/pos"
            className="inline-flex items-center gap-2 rounded-xl bg-[#3D261C] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#2B1D16]"
          >
            <ArrowUpRight className="h-4 w-4" />
            <span>Open POS</span>
          </Link>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void fetchDashboard(selectedDate)}
            className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading or Content */}
      {isLoading ? (
        <DashboardSkeleton />
      ) : data ? (
        <>
          {/* Row 1: KPI Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              title="Total revenue"
              value={formatCurrency(data.kpis.revenue)}
              trendPct={data.kpis.revenue_change_pct}
            />
            <KpiCard
              title="Total orders"
              value={data.kpis.orders}
              trendPct={data.kpis.orders_change_pct}
            />
            <KpiCard
              title="Total products"
              value={data.kpis.total_products}
              subtext={`${data.kpis.available_products} available today`}
            />
            <KpiCard
              title="Total employees"
              value={data.kpis.total_employees}
              subtext={`${data.kpis.active_employees} active staff`}
            />
          </div>

          {/* Row 2: Revenue Overview (2/3) + Best Sellers (1/3) */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <RevenueOverviewChart data={data.hourly_revenue} />
            </div>
            <div>
              <BestSellingProducts items={data.best_sellers} />
            </div>
          </div>

          {/* Row 3: Recent Orders */}
          <RecentOrdersTable orders={data.recent_orders} />
        </>
      ) : null}
    </div>
  );
}