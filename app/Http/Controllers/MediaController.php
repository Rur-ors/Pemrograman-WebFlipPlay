<?php
namespace App\Http\Controllers;
use App\Models\Media;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
class MediaController {
 public function index(Request $request) {
  $filters=$request->validate(['search'=>'nullable|string|max:255','type'=>'nullable|string|max:30']);
  $query=Media::query();
  if (!empty($filters['search'])) $query->where('title','like','%'.$filters['search'].'%');
  if (!empty($filters['type'])) $query->where('type',$filters['type']);
  return MediaResource::collection($query->orderBy('id')->get());
 }
 public function show(Media $media) { return new MediaResource($media->load('users')); }
 public function store(StoreMediaRequest $request) {
  $data=$request->safe()->except('thumbnail'); $path=null;
  if ($request->hasFile('thumbnail')) $data['thumbnail_path']=$path=$request->file('thumbnail')->store('thumbnails','public');
  try { $media=Media::create($data); } catch (\Throwable $e) { if ($path) Storage::disk('public')->delete($path); throw $e; }
  return (new MediaResource($media))->response()->setStatusCode(201);
 }
 public function update(UpdateMediaRequest $request, Media $media) {
  $data=$request->safe()->except('thumbnail'); $old=$media->thumbnail_path; $new=null;
  if ($request->hasFile('thumbnail')) $data['thumbnail_path']=$new=$request->file('thumbnail')->store('thumbnails','public');
  try { $media->update($data); } catch (\Throwable $e) { if ($new) Storage::disk('public')->delete($new); throw $e; }
  if ($new && $old && $new!==$old) Storage::disk('public')->delete($old);
  return new MediaResource($media->refresh());
 }
 public function destroy(Media $media) {
  $path=$media->thumbnail_path; $media->delete();
  if ($path) Storage::disk('public')->delete($path);
  return response()->json(['message'=>'Media deleted successfully']);
 }
}
