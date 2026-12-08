# Module 01 — Main Points & Lessons Learned (Auth & User Profile)

> **Big Idea:** Authentication proves **who** a user is, and token-based auth lets a separate Next.js frontend talk safely to a Laravel API.

---

## 1. Key Backend Concepts (Laravel API)
- **Password Hashing vs. Encryption:** You never store plain-text or decryptable passwords. `Hash::make()` creates a one-way bcrypt hash, and `Hash::check()` verifies login attempts safely.
- **Stateless API Tokens (Laravel Sanctum):** When a user logs in, Laravel issues a Personal Access Token (`Bearer <token>`). On every future API call, Sanctum validates that header and sets `$request->user()`.
- **Account Status Enforcement:** Valid email + password is not enough—real apps also check business rules like `status === 'active'` so fired/disabled staff cannot sign in.
- **Time-Limited Password Reset Tokens:** Reset links expire (30 minutes) and are single-use so stolen old emails cannot take over an account.
- **Safe File Uploads & Storage Symlinks:** Uploaded avatars live in `storage/app/public/` (exposed via `php artisan storage:link`), validated by file type and max size (`max:2048`), and old files are deleted when replaced.

## 2. Key Frontend Concepts (Next.js)
- **Global Auth State (`AuthContext`):** Holding `user` and `token` in one React Context avoids prop-drilling across every page.
- **Protected Routes & `401` Handling:** Automatically redirecting unauthenticated users (or expired tokens) to `/login`.
- **Multipart `FormData` vs. JSON:** Sending text forms as `application/json`, but sending image uploads (`avatar`) with `FormData`.
- **UX Polish:** Real-time password visibility toggle (`Show/Hide`) and live password-strength checkmarks (`8+ chars`, `number & symbol`).

## 3. Common Beginner Mistakes to Avoid
- Forgetting to hide `password` in Laravel's `$hidden` model array (never leak hashes in API JSON!).
- Forgetting `->ignore($user->id)` on the `unique:users,email` rule when updating your own profile (causes "email already taken" on your own email!).
- Returning `"Email does not exist"` vs. `"Wrong password"` separately (safer to return a generic `"Invalid credentials"`).

## 4. How to Talk About This in a Junior Interview
> *"I built token-based authentication connecting Next.js to Laravel Sanctum, including active-account checks, 30-minute expiring password resets, current-password verification before password updates, and validated avatar uploads using Laravel's public storage disk."*

## 5. Student Confidence Checklist ("I Truly Understand...")
- [ ] How `Authorization: Bearer <token>` flows from `src/lib/api.ts` to Laravel Sanctum.
- [ ] Why `401 Unauthorized` is different from `403 Forbidden`.
- [ ] How `FormData` uploads a file from Next.js to Laravel Storage.
