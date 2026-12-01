# Builds out\Varro-Server-win-x64.zip: self-contained Jellyfin server + Varro web app + ffmpeg + launcher.
# Prereqs: .NET 10 SDK, the jellyfin-web production build (npm run build:production), ffmpeg and ffprobe on PATH.
$ErrorActionPreference = 'Stop'
$root = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent   # the workspace folder
$out = Join-Path (Split-Path $PSScriptRoot -Parent) 'out'
$stage = Join-Path $out 'Varro-Server'
if (-not (Test-Path "$root\jellyfin-web\dist")) { throw "Missing $root\jellyfin-web\dist: build jellyfin-web first (npm run build:production)" }
$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
$ffprobe = (Get-Command ffprobe -ErrorAction SilentlyContinue).Source
if (-not $ffmpeg -or -not $ffprobe) { throw 'ffmpeg and ffprobe must be on PATH' }
Remove-Item $out -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force $stage | Out-Null

dotnet publish "$root\jellyfin\Jellyfin.Server\Jellyfin.Server.csproj" -c Release -r win-x64 --self-contained true -o "$stage\server"
if ($LASTEXITCODE) { throw 'dotnet publish failed' }
Copy-Item "$root\jellyfin-web\dist" "$stage\web" -Recurse
New-Item -ItemType Directory -Force "$stage\ffmpeg" | Out-Null
Copy-Item $ffmpeg "$stage\ffmpeg\ffmpeg.exe"
Copy-Item $ffprobe "$stage\ffmpeg\ffprobe.exe"

@'
@echo off
rem Starts Varro Server. Your settings and library database live in %LOCALAPPDATA%\Varro.
set "DATA=%LOCALAPPDATA%\Varro"
start "Varro Server" "%~dp0server\jellyfin.exe" --webdir "%~dp0web" --datadir "%DATA%\data" --configdir "%DATA%\config" --cachedir "%DATA%\cache" --logdir "%DATA%\log" --ffmpeg "%~dp0ffmpeg\ffmpeg.exe"
rem Give the server a few seconds to start before opening the app
timeout /t 8 /nobreak >nul
start "" http://localhost:8096/web/
'@ | Set-Content "$stage\Varro.cmd" -Encoding ascii

Compress-Archive "$stage\*" "$out\Varro-Server-win-x64.zip"
Get-Item "$out\Varro-Server-win-x64.zip" | Select-Object Name, Length
