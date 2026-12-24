# Module 03: User Management & Role-Based Access (RBAC)

> **Build Order:** Step 5 of 10  
> **Stack:** Laravel 12 API + Next.js App Router  
> **Goal:** Allow Administrators to add staff, assign roles (`admin`, `manager`, `cashier`), edit details, and safely disable accounts without losing sales history.

---

## 1. UI Screens in This Folder

| Image File | Next.js Route / Component | Purpose |
|---|---|---|
| `02 · User Management.png` | `/users` | `+ Add user` CTA, 4 KPI cards (`Total employees`, `Active accounts`, `Managers`, `Cashiers`), search + role/status filters, team table |
| `19 · Add user.png` | `/users/new` (optional full page) | Two-column add staff page with live `Selected role` permissions preview card |
| `Overlay · Add user.png` | `AddUserModal.tsx` | Quick modal to create a new team member |
| `Overlay · Edit user.png` | `EditUserModal.tsx` | Modal to edit `Full name`, `Email`, `Role`, `Status` |
| `Overlay · Disable user_.png` | `DisableUserModal.tsx` | Confirmation modal warning that disabling blocks login while keeping sales history |

---

## 2. Database & Middleware

Uses the `users` table from Module 01 (`role`: `admin | manager | cashier`, `status`: `active | disabled`).

Create **two tiny middleware files** in Laravel:
1. `EnsureActiveUser` — if the authenticated user's `status !== 'active'`, revoke their token and return `403`.
2. `CheckRole` (`role:admin` or `role:admin,manager`) — if `!in_array($request->user()->role, $roles)`, return `403 Forbidden`.

---

## 3. Laravel Backend API Steps

### Step 3.1 — Routes (`routes/api.php`)
All routes protected by `['auth:sanctum', 'active.user', 'role:admin']`:
- `GET /api/users?search=&role=&status=`
- `POST /api/users`
- `PUT /api/users/{user}`
- `PATCH /api/users/{user}/toggle-status`

### Step 3.2 — Simple Business Logic (`UserController`)
1. **`index`:**
   - Filter with clean `->when($search, ...)` (matches `first_name`, `last_name`, or `email`), `->when($role, ...)`, `->when($status, ...)`.
   - Also return `kpis`: `total_employees`, `added_this_month`, `active_accounts`, `managers_count`, `cashiers_count`.
2. **`store`:**
   - Validate `full_name`, `email` (unique), `role` (`in:admin,manager,cashier`), `status` (`in:active,disabled`).
   - Split `full_name`, generate a random temporary password (or default dev password + send `StaffInvitationMail` via Mailpit with a reset-password link so the new staff member sets their own password).
3. **`update`:**
   - Validate fields (`email` unique ignoring `$user->id`).
   - Prevent demoting yourself if you are the only active `admin`.
4. **`toggleStatus`:**
   - **Safety Rule:** Prevent an Admin from disabling their own account (`if ($user->id === $request->user()->id) return 422`).
   - Toggle `active` <-> `disabled`. If disabling, also delete their Sanctum tokens (`$user->tokens()->delete()`) so they are logged out immediately!

---

## 4. Test in Postman Before Building Next.js

- [ ] Calling `GET /api/users` with a **Cashier** token returns `403 Forbidden`.
- [ ] Calling `GET /api/users` with an **Admin** token returns KPIs + filtered user list.
- [ ] `POST /api/users` creates a new cashier and sends an invite email to Mailpit.
- [ ] `PATCH /api/users/{self}/toggle-status` returns `422` (cannot disable yourself).
- [ ] Disabling another user immediately invalidates their token on their next API call.

---

## 5. Next.js Frontend Steps

1. **Role Guard Helper (`src/components/RoleGuard.tsx`):**
   - Checks `user.role` in `AuthContext`; hides restricted sidebar links and shows a clean "Access Restricted" message if a Cashier manually types `/users` in the URL.
2. **Build `/users` (`src/app/(workspace)/users/page.tsx`):**
   - 4 KPI cards (`Total employees`, `Active accounts`, `Managers`, `Cashiers`).
   - Search input + `All roles` dropdown + `All statuses` dropdown.
   - `Team members` table showing status pill (`Active` green / `Disabled` gray), `Last active`, `Edit`, and `Disable` (red) or `Enable` (green).
3. **Build Modals (and `/users/new`):**
   - `AddUserModal`, `EditUserModal`, `DisableUserModal` (with warm amber info card showing user's name & email).
   - Refresh table + KPIs cleanly after every create/edit/toggle action.

---

## 6. AI Rules for This Module

- **Write by hand:** `CheckRole` middleware, `EnsureActiveUser` middleware, `UserController`, and the self-disable guard.
- **AI can assist:** Styling the `Users` table, modals, and `StaffInvitationMail` email HTML template.

---

## 7. Mentor Checkpoint (Before Merging PR)

- [ ] Student demos adding a user, disabling them, trying to log in as them (fails), then re-enabling them (succeeds).
- [ ] Student can answer:
  1. Why did we delete `$user->tokens()->delete()` when disabling an account?
  2. Why do we disable users instead of deleting them from the `users` table?
  3. Explain how `role:admin,manager` middleware works in Laravel.
