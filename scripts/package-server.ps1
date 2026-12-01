# Builds out\Varro-Server-win-x64.zip: self-contained Jellyfin server + Varro web app + ffmpeg + launcher.
# Prereqs: .NET 10 SDK, the jellyfin-web production build (npm run build:production), ffmpeg on PATH.
$ErrorActionPreference = 'Stop'
$root = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent   # the workspace folder
$out = Join-Path (Split-Path $PSScriptRoot -Parent) 'out'
$stage = Join-Path $out 'Varro-Server'
Remove-Item $out -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force $stage | Out-Null

dotnet publish "$root\jellyfin\Jellyfin.Server\Jellyfin.Server.csproj" -c Release -r win-x64 --self-contained true -o "$stage\server"
if ($LASTEXITCODE) { throw 'dotnet publish failed' }
Copy-Item "$root\jellyfin-web\dist" "$stage\web" -Recurse
New-Item -ItemType Directory -Force "$stage\ffmpeg" | Out-Null
Copy-Item (Get-Command ffmpeg).Source "$stage\ffmpeg\ffmpeg.exe"
$ffprobe = Get-Command ffprobe -ErrorAction SilentlyContinue
if ($ffprobe) { Copy-Item $ffprobe.Source "$stage\ffmpeg\ffprobe.exe" }

@'
@echo off
rem Starts Varro Server. Your settings and library database live in %LOCALAPPDATA%\Varro.
set "DATA=%LOCALAPPDATA%\Varro"
start "" http://localhost:8096/web/
"%~dp0server\jellyfin.exe" --webdir "%~dp0web" --datadir "%DATA%\data" --configdir "%DATA%\config" --cachedir "%DATA%\cache" --logdir "%DATA%\log" --ffmpeg "%~dp0ffmpeg\ffmpeg.exe"
'@ | Set-Content "$stage\Varro.cmd" -Encoding ascii

Compress-Archive "$stage\*" "$out\Varro-Server-win-x64.zip"
Get-Item "$out\Varro-Server-win-x64.zip" | Select-Object Name, Length
