<?php
namespace Database\Seeders;
use App\Models\User;
use Illuminate\Database\Seeder;

class DemoUserSeeder extends Seeder {
 public function run(): void {
  // Akun contoh hanya untuk lingkungan lokal, tidak dibuat di production.
  if (!app()->environment('local')) return;
  $password = config('flipplay.demo_user_password');
  if (!is_string($password) || strlen($password) < 8) return;
  $user = User::firstOrNew(['email' => config('flipplay.demo_user_email')]);
  if ($user->exists && $user->role !== 'user') {
   throw new \RuntimeException('Email demo user telah digunakan creator.');
  }
  if (!$user->exists) {
   $user->name = 'FlipPlay User';
   $user->password = $password;
   $user->role = 'user';
   $user->save();
  }
 }
}
