<?php
namespace App\Http\Requests;
use Illuminate\Foundation\Http\FormRequest;
class StoreMediaRequest extends FormRequest {
 public function authorize(): bool { return true; }
 public function rules(): array { return ['title'=>'required|string|max:255|unique:media,title','type'=>'required|string|in:movie,film,anime,series','genre'=>'required|string|max:100','description'=>'nullable|string|max:5000','release_year'=>'nullable|integer|min:1888|max:2100','thumbnail'=>'nullable|image|mimes:jpg,jpeg,png,webp|max:10240']; }
}
