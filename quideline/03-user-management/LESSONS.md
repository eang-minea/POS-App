# Module 03 — Main Points & Lessons Learned (User Management & RBAC)

> **Big Idea:** **Authentication** checks *who you are*; **Authorization (RBAC)** checks *what you are allowed to do*. Security always lives on the backend—hiding buttons in React is only UX!

---

## 1. Key Backend Concepts (Laravel API)
- **Role-Based Access Control (RBAC):** Separating staff into clear roles (`admin`, `manager`, `cashier`) and enforcing permissions with reusable Laravel middleware (`role:admin`, `role:admin,manager`).
- **Immediate Session Revocation:** When an Admin disables an employee, deleting `$user->tokens()->delete()` kicks them out immediately instead of letting an old token keep working.
- **Preserving Historical Integrity:** Never hard-delete employees—disabling them (`status = 'disabled'`) blocks login while keeping every past order linked to that cashier intact.
- **Self-Lockout Protection:** Guarding against an Admin disabling or demoting their own account (especially if they are the last active Admin).
- **Dynamic Multi-Filter Queries:** Combining optional `search`, `role`, and `status` filters cleanly using Eloquent's `->when()`.

## 2. Key Frontend Concepts (Next.js)
- **Role-Aware UI (`RoleGuard`):** Hiding admin-only navigation links and buttons for Cashiers while showing clean fallback messages on direct URL visits.
- **Safe Destructive Confirmations:** Using a dedicated confirmation modal (`DisableUserModal`) explaining the exact impact before calling `PATCH /api/users/{id}/toggle-status`.
- **Optimistic / Clean Refresh Patterns:** Reloading both the table and KPI summary cards after adding, editing, or toggling a staff member.

## 3. Common Beginner Mistakes to Avoid
- Only hiding the `/users` link in Next.js without putting `role:admin` middleware on `/api/users` (anyone with Postman could bypass the UI!).
- Hard-deleting a user row, causing foreign key errors or broken cashier names on old receipts.
- Leaving active Sanctum tokens alive after disabling a user.

## 4. How to Talk About This in a Junior Interview
> *"I implemented Role-Based Access Control with custom Laravel middleware enforcing Admin, Manager, and Cashier permissions on the API, paired with role-aware UI guards in Next.js. Disabling a staff member revokes all active Sanctum tokens immediately while preserving all historical sales records."*

## 5. Student Confidence Checklist ("I Truly Understand...")
- [ ] The difference between Authentication (`401`) and Authorization (`403`).
- [ ] Why backend middleware is mandatory even when the frontend hides restricted pages.
- [ ] Why we disable staff instead of deleting their database rows.
