<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

//public authentication routes

Route::prefix('auth')->group(function () {

    Route::post('/register', [AuthController::class, 'register']);
    // auth/register

    Route::post('/login', [AuthController::class, 'login']);
    // auth/login

    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    // auth/forgot-password

    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
    // auth/reset-password

});

// Protected routes (Sanctum Bearer token required)

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::post('/profile/avatar', [ProfileController::class, 'uploadAvatar']);
    Route::put('/profile/password', [ProfileController::class, 'changePassword']);
});


Route::middleware(['auth:sanctum', 'role:admin,manager'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index']);
});

// Admin-only routes
Route::middleware(['auth:sanctum', 'active.user', 'role:admin'])->group(function () {
    Route::get('/users', [UserController::class, 'index']);
    Route::post('/users', [UserController::class, 'store']);
    Route::put('/users/{user}', [UserController::class, 'update']);
    Route::patch('/users/{user}/toggle-status', [UserController::class, 'toggleStatus']);
});
