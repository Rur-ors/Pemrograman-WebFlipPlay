<?php
namespace App\Http\Requests;
use Illuminate\Foundation\Http\FormRequest;
class UpdateMediaRequest extends FormRequest {
 public function authorize(): bool { return true; }
 public function rules(): array { return ['title'=>['sometimes','required','string','max:255',\Illuminate\Validation\Rule::unique('media','title')->ignore($this->route('media'))],'type'=>'sometimes|required|string|in:movie,film,anime,series','genre'=>'sometimes|required|string|max:100','description'=>'sometimes|nullable|string|max:5000','release_year'=>'sometimes|nullable|integer|min:1888|max:2100','thumbnail'=>'sometimes|nullable|image|mimes:jpg,jpeg,png,webp|max:10240']; }
}
