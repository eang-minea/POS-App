# Module 01: Authentication & User Profile

> **Build Order:** Step 2 of 10 (after Setup & App Shell in Module 12)  
> **Stack:** Laravel 12 API (Sanctum Bearer Token) + Next.js App Router  
> **Goal:** Let staff securely register, log in, reset forgotten passwords, and manage their own profile & avatar.

---

## 1. UI Screens in This Folder

| Image File | Next.js Route / Component | Purpose |
|---|---|---|
| `17 · Login.png` | `/login` | Split-screen login form (`Work email`, `Password` + `Show`, `Remember me`, `Forgot password?`) |
| `18 · Register.png` | `/register` | Split-screen sign-up form (`Full name`, `Work email`, `Password`, `Confirm password`) |
| `16 · Forgot & Reset Password.png` | `/forgot-password` & `/reset-password` | Request reset link by email (Step 01) and choose new password with rule checklist (Step 02) |
| `Dialog · Check your inbox.png` | Modal on `/forgot-password` | Confirms reset email sent (expires in 30 minutes) |
| `Dialog · Password updated.png` | Modal on `/reset-password` & `/profile` | Confirms password changed successfully |
| `15 · Profile & Account.png` | `/profile` | View account status, upload avatar photo, update personal info, change password |

---

## 2. Database Table (`users`)

Extend Laravel's default `users` migration with these simple columns:

```text
users
├── id
├── first_name        (string)
├── last_name         (string)
├── email             (string, unique)
├── phone             (string, nullable)
├── password          (string, hashed)
├── role              (string: 'admin' | 'manager' | 'cashier', default 'cashier')
├── status            (string: 'active' | 'disabled', default 'active')
├── avatar            (string, nullable — file path in storage)
├── last_login_at     (timestamp, nullable)
├── last_active_at    (timestamp, nullable)
└── timestamps
```

*(Also uses Laravel's built-in `password_reset_tokens` and `personal_access_tokens` tables from Sanctum.)*

---

## 3. Laravel Backend API Steps

### Step 3.1 — Routes (`routes/api.php`)
- `POST /api/auth/register` — Public
- `POST /api/auth/login` — Public
- `POST /api/auth/forgot-password` — Public
- `POST /api/auth/reset-password` — Public
- `POST /api/auth/logout` — `auth:sanctum`
- `GET /api/auth/me` — `auth:sanctum`
- `GET /api/profile` — `auth:sanctum`
- `PUT /api/profile` — `auth:sanctum`
- `POST /api/profile/avatar` — `auth:sanctum`
- `PUT /api/profile/password` — `auth:sanctum`

### Step 3.2 — Simple Business Logic
1. **Login (`AuthController@login`):**
   - Validate `email` and `password`.
   - Find user by `email` and verify `Hash::check($request->password, $user->password)`.
   - **Important Rule:** Check `if ($user->status !== 'active')` -> return `403` (`"Your account has been disabled."`).
   - Update `last_login_at = now()`, create token `$user->createToken('pos-token')->plainTextToken`, and return:
     ```json
     {
       "success": true,
       "message": "Login successful",
       "data": { "token": "1|abc...", "user": { "id": 1, "first_name": "Alex", "role": "admin" } }
     }
     ```
2. **Register (`AuthController@register`):**
   - Validate `full_name`, `email` (unique), `password` (`min:8`, confirmed, letters + numbers + symbol).
   - Split `full_name` into `first_name` and `last_name`, hash password, create user (`role = cashier`, `status = active`), return token + user.
3. **Password Reset:**
   - Set `'expire' => 30` in `config/auth.php` (`passwords.users.expire`) to match the UI's 30-minute notice.
   - Send reset link pointing to Next.js: `http://localhost:3000/reset-password?token=...&email=...` (test locally with Mailpit).
4. **Profile (`ProfileController`):**
   - `update`: validate `first_name`, `last_name`, `email` (`Rule::unique('users')->ignore($user->id)`), `phone`.
   - `uploadAvatar`: validate `avatar` (`image|mimes:jpg,jpeg,png|max:2048`), delete old file if present, store in `public/avatars`.
   - `changePassword`: validate `current_password` (`Hash::check`), update with hashed `new_password`.

---

## 4. Test in Postman Before Building Next.js

- [ ] `POST /api/auth/register` creates user and returns `201` + `token`.
- [ ] `POST /api/auth/login` with wrong password returns `401`.
- [ ] `POST /api/auth/login` with a `disabled` user returns `403`.
- [ ] `GET /api/auth/me` with `Authorization: Bearer <token>` returns current user; without token returns `401`.
- [ ] `POST /api/profile/avatar` with a PNG file saves to `storage/app/public/avatars` and returns the image URL.
- [ ] `PUT /api/profile/password` fails if `current_password` is wrong, succeeds if right.

---

## 5. Next.js Frontend Steps

1. **Create `src/context/AuthContext.tsx`:**
   - Stores `user` and `token` (saved in `localStorage`).
   - Provides `login()`, `logout()`, `refreshUser()`, and `isLoading`.
   - Redirects to `/login` if an unauthenticated user visits any `(workspace)` route.
2. **Create `src/app/(auth)/layout.tsx`:**
   - Reusable split-screen layout: espresso brand hero on the left (`MORNING RITUAL`), cream canvas on the right.
3. **Build Auth Pages:**
   - `/login`: Form + password `Show/Hide` toggle + error banner + calls `POST /api/auth/login`.
   - `/register`: Form + password strength hint + calls `POST /api/auth/register`.
   - `/forgot-password`: Email form -> opens `Check your inbox` modal on success.
   - `/reset-password`: Reads `token` & `email` from URL query, shows live checkmarks (`✓ At least 8 characters`, `✓ Number & symbol`), opens `Password updated` modal on success.
4. **Build `/profile` (`src/app/(workspace)/profile/page.tsx`):**
   - Left card: Avatar + `Change photo` file picker (`FormData` upload) + Member since / Last sign-in / Status.
   - Right cards: Personal info form (`Update profile`) and Password form (`Change password`).

---

## 6. AI Rules for This Module

- **Write by hand:** Migration columns, `AuthController@login` (password + active status check), `ProfileController` validation, and `AuthContext.tsx`.
- **AI can assist:** Styling the split-screen Tailwind auth layout and debugging CORS / Mailpit config.

---

## 7. Mentor Checkpoint (Before Merging PR)

- [ ] Student demos Login, Register, Disabled-User Block, Password Reset, and Avatar Upload live.
- [ ] Student can answer:
  1. Why do we hash passwords instead of saving plain text?
  2. How does Laravel Sanctum know which user is making a request from Next.js?
  3. Why did we pass `->ignore($user->id)` on the email unique rule in Profile Update?
