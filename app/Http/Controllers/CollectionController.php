<?php
namespace App\Http\Controllers;
use App\Models\User;
use App\Models\Media;
use App\Http\Requests\AttachMediaRequest;
use App\Http\Resources\MediaResource;
use Illuminate\Support\Facades\DB;
class CollectionController {
 private function own(User $user): void { abort_unless((int) auth('api')->id() === (int) $user->id,403,'Only your own collection is accessible.'); }
 public function index(User $user) { $this->own($user); return MediaResource::collection($user->collection()->orderBy('media.id')->get()); }
 public function store(AttachMediaRequest $request, User $user) {
  $this->own($user); $id=$request->validated('media_id');
  return DB::transaction(function() use($user,$id) {
   $owner=User::query()->lockForUpdate()->findOrFail($user->id);
   if ($owner->collection()->where('media.id',$id)->exists()) return response()->json(['message'=>'Media already in collection'],409);
   $owner->collection()->attach($id);
   return response()->json(['message'=>'Media added to collection','media_id'=>$id],201);
  });
 }
 public function destroy(User $user, Media $media) {
  $this->own($user);
  if (!$user->collection()->detach($media->id)) return response()->json(['message'=>'Media not in collection'],404);
  return response()->json(['message'=>'Media removed from collection']);
 }
}
