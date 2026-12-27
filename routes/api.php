<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\CollectionController;
// PUBLIC: katalog dan autentikasi awal.
Route::prefix('auth')->group(function () {
 Route::post('register',[AuthController::class,'register']);
 Route::post('login',[AuthController::class,'login']);
});
Route::apiResource('media',MediaController::class)->only(['index','show'])->parameters(['media'=>'media']);
// PROTECTED: JWT wajib, sebelum middleware role.
Route::middleware('auth:api')->group(function () {
 Route::get('auth/me',[AuthController::class,'me']);
 Route::post('auth/logout',[AuthController::class,'logout']);
 Route::get('users/{user}/collection',[CollectionController::class,'index']);
 Route::post('users/{user}/collection',[CollectionController::class,'store']);
 Route::delete('users/{user}/collection/{media}',[CollectionController::class,'destroy']);
 Route::middleware('role:creator')->group(function () {
  // Endpoint tulis Modul 4 dipertahankan, kini wajib creator.
  Route::apiResource('media',MediaController::class)->only(['store','update','destroy'])->parameters(['media'=>'media']);
  // Creator Studio: semua CRUD (termasuk read) hanya creator.
  Route::prefix('creator')->name('creator.')->group(function () {
   Route::apiResource('media',MediaController::class)->parameters(['media'=>'media']);
  });
 });
});
