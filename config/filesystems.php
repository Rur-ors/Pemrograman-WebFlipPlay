<?php
return ['default'=>env('FILESYSTEM_DISK','local'), 'disks'=>[
 'local'=>['driver'=>'local','root'=>storage_path('app/private'),'throw'=>false],
 'public'=>['driver'=>'local','root'=>storage_path('app/public'),'url'=>rtrim(env('APP_URL','http://127.0.0.1:8000'),'/').'/storage','visibility'=>'public','throw'=>true],
], 'links'=>[public_path('storage')=>storage_path('app/public')]];
