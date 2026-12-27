<?php
use Illuminate\Support\Facades\Route;
Route::get('/', fn () => response()->json(['app'=>'FlipPlay', 'module'=>6, 'catalog'=>'/api/media']));
