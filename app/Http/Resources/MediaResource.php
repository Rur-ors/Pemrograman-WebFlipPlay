<?php
namespace App\Http\Resources;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;
class MediaResource extends JsonResource {
 public function toArray(Request $request): array {
  return ['id'=>$this->id,'title'=>$this->title,'type'=>$this->type,'genre'=>$this->genre,'description'=>$this->description,'release_year'=>$this->release_year,
   'thumbnail_path'=>$this->thumbnail_path,'thumbnail_url'=>$this->thumbnail_path ? Storage::disk('public')->url($this->thumbnail_path) : null,
   'users'=>$this->whenLoaded('users', fn()=> $this->users->map(fn($user)=>['id'=>$user->id,'name'=>$user->name])),
   'created_at'=>$this->created_at,'updated_at'=>$this->updated_at];
 }
}
