<?php
namespace Database\Seeders;
use App\Models\Media;
use Illuminate\Database\Seeder;
class DatabaseSeeder extends Seeder {
 public function run(): void {
  $this->call([CreatorSeeder::class, DemoUserSeeder::class]);
  foreach ([['title'=>'Langit Senja','type'=>'movie','genre'=>'Drama','release_year'=>2025],['title'=>'Petualangan Awan','type'=>'anime','genre'=>'Fantasy','release_year'=>2026]] as $media) Media::firstOrCreate(['title'=>$media['title']], $media);
 }
}
