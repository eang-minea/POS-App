"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import type { RecentOrderItem } from "@/types/dashboard";
import { formatCurrency, formatTime } from "@/lib/format";

interface RecentOrdersTableProps {
  orders: RecentOrderItem[];
}

export function RecentOrdersTable({ orders }: RecentOrdersTableProps) {
  const router = useRouter();

  return (
    <div className="rounded-2xl border border-[#EFE7DC] bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-[#2B1D16]">
          Recent orders
        </h2>
        <Link
          href="/sales"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B1D16] hover:text-[#7A6356]"
        >
          <span>View all orders</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-[#E6DDD2] bg-[#FAF6F0]/60 text-sm text-[#7A6356]">
          No orders found for this date.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#EFE7DC] text-xs font-medium text-[#7A6356]">
                <th className="py-3 pr-4">Order ID</th>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 pl-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3ECE3]">
              {orders.map((order) => {
                const isCompleted = order.status.toLowerCase() === "completed";

                return (
                  <tr
                    key={order.id}
                    onClick={() => router.push(`/sales/${order.id}`)}
                    className="cursor-pointer transition-colors hover:bg-[#FAF6F0]"
                  >
                    <td className="py-3.5 pr-4 font-medium text-[#2B1D16]">
                      {order.order_number}
                    </td>
                    <td className="py-3.5 px-4 text-[#7A6356]">
                      {formatTime(order.created_at)}
                    </td>
                    <td className="py-3.5 px-4 text-[#2B1D16]">
                      {order.customer_name}
                    </td>
                    <td className="py-3.5 px-4 text-[#7A6356]">
                      {order.items_count}{" "}
                      {order.items_count === 1 ? "item" : "items"}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#2B1D16]">
                      {formatCurrency(order.total_amount)}
                    </td>
                    <td className="py-3.5 px-4 text-[#7A6356]">
                      {order.payment_method ?? "—"}
                    </td>
                    <td className="py-3.5 pl-4 text-right">
                      <span
                        className={`text-xs font-semibold capitalize ${
                          isCompleted ? "text-emerald-700" : "text-rose-600"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}