<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'date' => ['nullable', 'date_format:Y-m-d'],
        ]);

        $date = isset($validated['date'])
            ? Carbon::createFromFormat('Y-m-d', $validated['date'])->startOfDay()
            : today();

        // Use ->copy() so $date is not mutated
        $yesterday = $date->copy()->subDay();

        // 1. KPI Cards
        $todayRevenue = (float) Order::where('status', 'completed')
            ->whereDate('created_at', $date)
            ->sum('total_amount');

        $yesterdayRevenue = (float) Order::where('status', 'completed')
            ->whereDate('created_at', $yesterday)
            ->sum('total_amount');

        $todayOrders = Order::where('status', 'completed')
            ->whereDate('created_at', $date)
            ->count();

        $yesterdayOrders = Order::where('status', 'completed')
            ->whereDate('created_at', $yesterday)
            ->count();

        $totalProducts = Product::count();
        $availableProducts = Product::where('is_available', true)->count();

        $totalEmployees = User::count();
        $activeEmployees = User::where('status', 'active')->count();

        // 2. Hourly Revenue Bar Chart (7 AM - 6 PM)
        $hourlyRevenue = $this->getHourlyRevenue($date);

        // 3. Best-Selling Products (Top 3)
        $bestSellers = OrderItem::query()
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->leftJoin('products', 'order_items.product_id', '=', 'products.id')
            ->where('orders.status', 'completed')
            ->whereDate('orders.created_at', $date)
            ->groupBy('order_items.product_id', 'order_items.product_name', 'products.image')
            ->select([
                'order_items.product_id',
                'order_items.product_name as name',
                'products.image',
                DB::raw('SUM(order_items.quantity) as qty_sold'),
                DB::raw('SUM(order_items.line_total) as revenue'),
            ])
            ->orderByDesc('revenue')
            ->limit(3)
            ->get()
            ->map(fn($row) => [
                'product_id' => (int) $row->product_id,
                'name' => $row->name,
                'image' => $row->image,
                'qty_sold' => (int) $row->qty_sold,
                'revenue' => round((float) $row->revenue, 2),
            ])
            ->values();

        // 4. Recent Orders (Latest 5 for the selected date)
        $recentOrders = Order::query()
            ->withCount('items')
            ->whereDate('created_at', $date)
            ->latest('created_at')
            ->limit(5)
            ->get()
            ->map(fn(Order $order) => [
                'id' => $order->id,
                'order_number' => $order->order_number ?? ('#MR-' . $order->id),
                'items_count' => $order->items_count,
                'customer_name' => $order->customer_name,
                'total_amount' => round((float) $order->total_amount, 2),
                'payment_method' => $order->payment_method,
                'status' => $order->status,
                'created_at' => $order->created_at?->toIso8601String(),
            ])
            ->values();

        return response()->json([
            'success' => true,
            'data' => [
                'date' => $date->toDateString(),
                'kpis' => [
                    'revenue' => round($todayRevenue, 2),
                    'revenue_change_pct' => $this->calculateChangePct($todayRevenue, $yesterdayRevenue),
                    'orders' => $todayOrders,
                    'orders_change_pct' => $this->calculateChangePct($todayOrders, $yesterdayOrders),
                    'total_products' => $totalProducts,
                    'available_products' => $availableProducts,
                    'total_employees' => $totalEmployees,
                    'active_employees' => $activeEmployees,
                ],
                'hourly_revenue' => $hourlyRevenue,
                'best_sellers' => $bestSellers,
                'recent_orders' => $recentOrders,
            ],
        ]);
    }
    private function calculateChangePct(float|int $current, float|int $previous): float
    {
        if ($previous == 0) {
            return $current > 0 ? 100.0 : 0.0;
        }

        return round((($current - $previous) / $previous) * 100, 1);
    }
    private function getHourlyRevenue(Carbon $date): array
    {
        $hourExpr = DB::getDriverName() === 'sqlite'
            ? "CAST(strftime('%H', created_at) AS INTEGER)"
            : 'HOUR(created_at)';

        $rows = Order::query()
            ->where('status', 'completed')
            ->whereDate('created_at', $date)
            ->selectRaw("{$hourExpr} as hour_num, SUM(total_amount) as amount")
            ->groupBy('hour_num')
            ->pluck('amount', 'hour_num');

        $buckets = [];
        $maxAmount = 0.0;

        for ($hour = 7; $hour <= 18; $hour++) {
            $amount = round((float) ($rows[$hour] ?? 0), 2);
            if ($amount > $maxAmount) {
                $maxAmount = $amount;
            }

            $buckets[] = [
                'label' => Carbon::createFromTime($hour)->format('g A'),
                'amount' => $amount,
                'is_peak' => false,
            ];
        }

        if ($maxAmount > 0) {
            foreach ($buckets as &$bucket) {
                if ($bucket['amount'] === $maxAmount) {
                    $bucket['is_peak'] = true;
                }
            }
        }

        return $buckets;
    }
}
