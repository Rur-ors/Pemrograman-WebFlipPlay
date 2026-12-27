$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
function Run($exe, [string[]]$arguments) {
    & $exe @arguments
    if ($LASTEXITCODE -ne 0) { throw "Gagal: $exe $arguments" }
}
if (!(Test-Path .env)) { Copy-Item .env.example .env }
Run php @('-v')
Run composer @('install','--no-interaction')
$envText = Get-Content .env -Raw
if ($envText -match '(?m)^APP_KEY=\s*$') { Run php @('artisan','key:generate') }
if ($envText -match '(?m)^JWT_SECRET=\s*$') { Run php @('artisan','jwt:secret') }
Run php @('artisan','config:clear')
Run php @('artisan','migrate','--seed')
if (!(Test-Path public/storage)) { Run php @('artisan','storage:link') }
Run php @('artisan','route:list','--path=api')
Write-Host 'Setup selesai. Jalankan php artisan serve.'
