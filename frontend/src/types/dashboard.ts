export interface DashboardKpis {
  revenue: number;
  revenue_change_pct: number;
  orders: number;
  orders_change_pct: number;
  total_products: number;
  available_products: number;
  total_employees: number;
  active_employees: number;
}

export interface HourlyRevenuePoint {
  label: string;
  amount: number;
  is_peak: boolean;
}

export interface BestSellerItem {
  product_id: number;
  name: string;
  image: string | null;
  qty_sold: number;
  revenue: number;
}

export interface RecentOrderItem {
  id: number;
  order_number: string;
  items_count: number;
  customer_name: string;
  total_amount: number;
  payment_method: string | null;
  status: string;
  created_at: string | null;
}

export interface DashboardData {
  date: string;
  kpis: DashboardKpis;
  hourly_revenue: HourlyRevenuePoint[];
  best_sellers: BestSellerItem[];
  recent_orders: RecentOrderItem[];
}