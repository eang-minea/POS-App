<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\StaffInvitationMail;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'role' => ['nullable', Rule::in(['admin', 'manager', 'cashier'])],
            'status' => ['nullable', Rule::in(['active', 'disabled'])],
        ]);

        $search = isset($validated['search']) ? trim($validated['search']) : null;
        $role = $validated['role'] ?? null;
        $status = $validated['status'] ?? null;

        $users = User::query()
            ->when($search, function ($query, string $search) {
                // Grouped inside a closure so OR does not bypass role/status filters
                $query->where(function ($sub) use ($search) {
                    $sub->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->when($role, fn ($query, string $role) => $query->where('role', $role))
            ->when($status, fn ($query, string $status) => $query->where('status', $status))
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (User $user) => $this->formatUser($user))
            ->values();

        // KPIs are always computed across ALL employees (unfiltered)
        $kpis = [
            'total_employees' => User::count(),
            'added_this_month' => User::where('created_at', '>=', now()->startOfMonth())->count(),
            'active_accounts' => User::where('status', 'active')->count(),
            'managers_count' => User::where('role', 'manager')->count(),
            'cashiers_count' => User::where('role', 'cashier')->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => [
                'kpis' => $kpis,
                'users' => $users,
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'role' => ['required', Rule::in(['admin', 'manager', 'cashier'])],
            'status' => ['required', Rule::in(['active', 'disabled'])],
        ]);

        [$firstName, $lastName] = $this->splitFullName($validated['full_name']);

        // User model casts 'password' => 'hashed', so Str::random(32) is hashed automatically
        $user = User::create([
            'first_name' => $firstName,
            'last_name' => $lastName,
            'email' => strtolower(trim($validated['email'])),
            'password' => Str::random(32),
            'role' => $validated['role'],
            'status' => $validated['status'],
        ]);

        if ($user->status === 'active') {
            $token = Password::createToken($user);
            $frontendUrl = rtrim(env('FRONTEND_URL', 'http://localhost:3000'), '/');
            $setupUrl = "{$frontendUrl}/reset-password?token={$token}&email=" . urlencode($user->email);

            Mail::to($user->email)->send(new StaffInvitationMail($user, $setupUrl));
        }

        return response()->json([
            'success' => true,
            'message' => $user->status === 'active'
                ? 'User created and invitation email sent.'
                : 'User created as disabled.',
            'data' => $this->formatUser($user),
        ], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'role' => ['required', Rule::in(['admin', 'manager', 'cashier'])],
            'status' => ['required', Rule::in(['active', 'disabled'])],
        ]);

        // Guard 1: Admin cannot disable their own account from the edit form
        if ($user->id === $request->user()->id && $validated['status'] !== 'active') {
            return response()->json([
                'success' => false,
                'message' => 'You cannot disable your own account.',
            ], 422);
        }

        // Guard 2: Cannot demote or disable the last active admin
        if ($user->role === 'admin' && $user->status === 'active') {
            $losingAdminAccess = $validated['role'] !== 'admin' || $validated['status'] !== 'active';

            if ($losingAdminAccess && ! $this->hasOtherActiveAdmin($user)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cannot remove or disable the last active administrator.',
                ], 422);
            }
        }

        [$firstName, $lastName] = $this->splitFullName($validated['full_name']);

        $user->update([
            'first_name' => $firstName,
            'last_name' => $lastName,
            'email' => strtolower(trim($validated['email'])),
            'role' => $validated['role'],
            'status' => $validated['status'],
        ]);

        // Immediately log the user out if status was changed to disabled
        if ($user->status === 'disabled') {
            $user->tokens()->delete();
        }

        return response()->json([
            'success' => true,
            'message' => 'User updated successfully.',
            'data' => $this->formatUser($user->fresh()),
        ]);
    }

    public function toggleStatus(Request $request, User $user): JsonResponse
    {
        // Guard 1: Admin cannot disable themselves
        if ($user->id === $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot disable your own account.',
            ], 422);
        }

        $nextStatus = $user->status === 'active' ? 'disabled' : 'active';

        // Guard 2: Cannot disable the last active admin
        if ($nextStatus === 'disabled' && $user->role === 'admin' && ! $this->hasOtherActiveAdmin($user)) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot disable the last active administrator.',
            ], 422);
        }

        $user->forceFill(['status' => $nextStatus])->save();

        if ($nextStatus === 'disabled') {
            $user->tokens()->delete();
        }

        return response()->json([
            'success' => true,
            'message' => $nextStatus === 'disabled'
                ? 'User disabled successfully.'
                : 'User enabled successfully.',
            'data' => $this->formatUser($user),
        ]);
    }

    private function splitFullName(string $fullName): array
    {
        $parts = preg_split('/\s+/', trim($fullName), 2);

        return [$parts[0], $parts[1] ?? ''];
    }

    private function hasOtherActiveAdmin(User $user): bool
    {
        return User::where('role', 'admin')
            ->where('status', 'active')
            ->where('id', '!=', $user->id)
            ->exists();
    }

    private function formatUser(User $user): array
    {
        return [
            'id' => $user->id,
            'first_name' => $user->first_name,
            'last_name' => $user->last_name,
            'full_name' => trim($user->first_name . ' ' . $user->last_name),
            'email' => $user->email,
            'role' => $user->role,
            'status' => $user->status,
            'avatar' => $user->avatar,
            'last_login_at' => $user->last_login_at?->toIso8601String(),
            'last_active_at' => $user->last_active_at?->toIso8601String(),
            'created_at' => $user->created_at?->toIso8601String(),
        ];
    }
}