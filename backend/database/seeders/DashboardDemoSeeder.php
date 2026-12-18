<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DashboardDemoSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Staff accounts (admin, manager, active cashier, disabled cashier)
        $admin = User::updateOrCreate(
            ['email' => 'admin@morningritual.test'],
            [
                'first_name' => 'Alex',
                'last_name' => 'Morgan',
                'password' => Hash::make('Password1!'),
                'role' => 'admin',
                'status' => 'active',
            ]
        );

        User::updateOrCreate(
            ['email' => 'manager@morningritual.test'],
            [
                'first_name' => 'Sam',
                'last_name' => 'Lee',
                'password' => Hash::make('Password1!'),
                'role' => 'manager',
                'status' => 'active',
            ]
        );

        $cashier = User::updateOrCreate(
            ['email' => 'cashier@morningritual.test'],
            [
                'first_name' => 'Jamie',
                'last_name' => 'Cruz',
                'password' => Hash::make('Password1!'),
                'role' => 'cashier',
                'status' => 'active',
            ]
        );

        User::updateOrCreate(
            ['email' => 'inactive@morningritual.test'],
            [
                'first_name' => 'Taylor',
                'last_name' => 'Kim',
                'password' => Hash::make('Password1!'),
                'role' => 'cashier',
                'status' => 'disabled',
            ]
        );

        // 2. Products (including one unavailable item to verify KPI counts)
        $latte = Product::create(['name' => 'Iced Latte', 'price' => 5.50, 'image' => null, 'is_available' => true]);
        $cappuccino = Product::create(['name' => 'Cappuccino', 'price' => 4.75, 'image' => null, 'is_available' => true]);
        $croissant = Product::create(['name' => 'Butter Croissant', 'price' => 3.50, 'image' => null, 'is_available' => true]);
        $matcha = Product::create(['name' => 'Matcha Latte', 'price' => 5.25, 'image' => null, 'is_available' => false]);

        // 3. Orders for today (multiple hours + 1 voided order) & yesterday
        $today = today();
        $yesterday = today()->subDay();

        $sampleOrders = [
            // Yesterday (for % change comparison)
            ['num' => '#MR-1040', 'at' => $yesterday->copy()->setTime(9, 15), 'method' => 'Cash', 'status' => 'completed', 'items' => [[$latte, 2], [$croissant, 1]]],
            ['num' => '#MR-1041', 'at' => $yesterday->copy()->setTime(12, 30), 'method' => 'Card', 'status' => 'completed', 'items' => [[$cappuccino, 3]]],

            // Today across hours 7 AM - 6 PM
            ['num' => '#MR-1042', 'at' => $today->copy()->setTime(8, 10), 'method' => 'Cash', 'status' => 'completed', 'items' => [[$latte, 2], [$cappuccino, 1]]],
            ['num' => '#MR-1043', 'at' => $today->copy()->setTime(10, 42), 'method' => 'QR Pay', 'status' => 'completed', 'items' => [[$latte, 4], [$croissant, 2]]],
            ['num' => '#MR-1044', 'at' => $today->copy()->setTime(12, 15), 'method' => 'Card', 'status' => 'completed', 'items' => [[$latte, 6], [$cappuccino, 5], [$croissant, 4]]],
            ['num' => '#MR-1045', 'at' => $today->copy()->setTime(15, 20), 'method' => 'Cash', 'status' => 'completed', 'items' => [[$cappuccino, 2], [$matcha, 1]]],
            // Voided order today — must be excluded from revenue & best sellers
            ['num' => '#MR-1046', 'at' => $today->copy()->setTime(16, 5), 'method' => 'Card', 'status' => 'voided', 'items' => [[$latte, 10]]],
        ];

        foreach ($sampleOrders as $entry) {
            $total = collect($entry['items'])->sum(fn($pair) => $pair[0]->price * $pair[1]);

            $order = new Order([
                'order_number' => $entry['num'],
                'user_id' => $cashier->id ?? $admin->id,
                'customer_name' => 'Walk-in customer',
                'total_amount' => $total,
                'payment_method' => $entry['method'],
                'status' => $entry['status'],
            ]);
            // Set created_at explicitly (not mass-assignable in $fillable)
            $order->created_at = $entry['at'];
            $order->updated_at = $entry['at'];
            $order->save();

            foreach ($entry['items'] as [$product, $qty]) {
                $item = new OrderItem([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'quantity' => $qty,
                    'unit_price' => $product->price,
                    'line_total' => $product->price * $qty,
                ]);
                $item->created_at = $entry['at'];
                $item->updated_at = $entry['at'];
                $item->save();
            }
        }
    }
}
