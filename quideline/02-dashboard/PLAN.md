# Module 02: Admin Dashboard

> **Build Order:** Step 10 of 10 (build after Products, Users, and Orders exist so real data fills every chart!)  
> **Stack:** Laravel 12 API + Next.js App Router + Recharts  
> **Goal:** Give admins and managers an instant daily overview of revenue, order volume, top-selling drinks, and recent transactions.

---

## 1. UI Screens in This Folder

| Image File | Next.js Route | Purpose |
|---|---|---|
| `01 · Admin Dashboard.png` | `/dashboard` | Greeting header, date selector, `Open POS` shortcut, 4 KPI cards, hourly `Revenue overview` bar chart, `Best-selling products` list, `Recent orders` table |

---

## 2. Database Tables Read (Read-Only Module)

This module creates **zero new tables**. It aggregates data from:
- `orders` (filtered by `status = 'completed'` and selected date!)
- `order_items` (grouped by product for best sellers)
- `products` (total count + `is_available = true` count)
- `users` (total employees + active count)

---

## 3. Laravel Backend API Steps

### Step 3.1 — Route (`routes/api.php`)
- `GET /api/dashboard?date=2025-06-18` — `auth:sanctum`, `role:admin,manager`

### Step 3.2 — Simple Business Logic (`DashboardController@index`)
Keep the logic easy to read by breaking it into 4 clear queries for the selected `$date` (default `today()`):

1. **KPI Cards:**
   - `today_revenue` = `Order::where('status', 'completed')->whereDate('created_at', $date)->sum('total_amount')`
   - `yesterday_revenue` = same query for `$date->copy()->subDay()` -> compute `% change` cleanly (guard division by zero!).
   - `today_orders` + `% change vs yesterday`.
   - `total_products` & `available_products`.
   - `total_employees` & `active_employees`.
2. **Hourly Revenue Bar Chart (7 AM – 6 PM):**
   - Fetch completed orders for `$date`, group by hour (`HOUR(created_at)`), fill missing hours with `0` so the chart always has smooth hourly bars, and mark the highest-revenue hour (`is_peak: true`) for the dark espresso bar highlight.
3. **Best-Selling Products (Top 3):**
   - Join `order_items` with completed `orders` on `$date`, `GROUP BY product_id, product_name`, `SUM(quantity) as qty_sold`, `SUM(line_total) as revenue`, `ORDER BY revenue DESC LIMIT 3`.
4. **Recent Orders (Latest 5):**
   - Latest 5 orders with `items_count`, `customer_name`, `total_amount`, `payment_method`, `status`, `created_at`.

### Example Response Shape
```json
{
  "success": true,
  "data": {
    "date": "2025-06-18",
    "kpis": {
      "revenue": 1284.50,
      "revenue_change_pct": 12.8,
      "orders": 186,
      "orders_change_pct": 8.2,
      "total_products": 48,
      "available_products": 44,
      "total_employees": 12,
      "active_employees": 8
    },
    "hourly_revenue": [
      { "label": "7 AM", "amount": 160.00, "is_peak": false },
      { "label": "12 PM", "amount": 740.00, "is_peak": true }
    ],
    "best_sellers": [
      { "product_id": 1, "name": "Iced Latte", "image": "/storage/...", "qty_sold": 48, "revenue": 264.00 }
    ],
    "recent_orders": [ ... ]
  }
}
```

---

## 4. Test in Postman Before Building Next.js

- [ ] `GET /api/dashboard` returns `200` for Admin and Manager.
- [ ] `GET /api/dashboard` returns `403` for Cashier.
- [ ] Passing `?date=2025-06-17` changes KPIs and chart data accurately.
- [ ] Voiding an order reduces `kpis.revenue` immediately (proving voided orders are excluded).

---

## 5. Next.js Frontend Steps

1. **Create `src/app/(workspace)/dashboard/page.tsx`:**
   - Top row: Greeting (`A fresh start to a great day.`), formatted date subtitle, `<input type="date">` picker, and dark espresso `Open POS` button linking to `/pos`.
   - Row 1: 4 `<KpiCard />` components (`Total revenue`, `Total orders`, `Total products`, `Total employees`).
   - Row 2 (2 columns):
     - Left (2/3 width): `Revenue overview` bar chart using `recharts` (`<ResponsiveContainer>`, `<BarChart>`, `<Bar>` with `<Cell>` highlighting peak hour in `#3D261C` and others in `#E6DDD2`).
     - Right (1/3 width): `Best-selling products` list with rounded square thumbnails, qty sold, and bold revenue.
   - Row 3: `Recent orders` table with `View all orders →` link to `/sales` (clicking a row navigates to `/sales/[id]`).
2. **Loading & Empty States:**
   - Show clean skeleton cards while fetching, and a friendly empty message if a selected date has `$0` sales.

---

## 6. AI Rules for This Module

- **Write by hand:** All 4 aggregate queries in `DashboardController`, the `% change` helper (handling `$yesterday == 0`), and the date-change `useEffect` fetch in Next.js.
- **AI can assist:** Recharts `<Tooltip />` formatting and rounded bar corner styling.

---

## 7. Mentor Checkpoint (Before Merging PR)

- [ ] Student changes the date picker and shows KPIs, chart, and recent orders updating live.
- [ ] Student can answer:
  1. Why must we filter `where('status', 'completed')` on revenue queries?
  2. What happens to your `% change vs yesterday` formula if yesterday's revenue was `$0`?
  3. Why do we compute dashboard KPIs on the Laravel backend instead of sending all 10,000 orders to Next.js?
