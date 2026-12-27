<?php
namespace Database\Seeders;
use App\Models\User;
use Illuminate\Database\Seeder;
class CreatorSeeder extends Seeder {
 public function run(): void {
  $password = config('flipplay.creator_password');
  if (!is_string($password) || strlen($password)<8) throw new \RuntimeException('Isi CREATOR_PASSWORD di .env (minimal 8 karakter).');
  $creator = User::firstOrNew(['email'=>config('flipplay.creator_email')]);
  if ($creator->exists && $creator->role !== 'creator') throw new \RuntimeException('Email creator sudah dipakai akun user. Ganti CREATOR_EMAIL.');
  $creator->name = 'FlipPlay Creator'; $creator->password = $password; $creator->role = 'creator'; $creator->save();
 }
}
