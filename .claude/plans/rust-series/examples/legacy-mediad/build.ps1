# Windows 빌드(MSVC Build Tools). 사용: pwsh -File build.ps1 [출력 디렉터리]
# 소켓 모드는 POSIX 전용이라 Windows 빌드에는 표준 입출력 모드만 있다.
param([string]$Out = (Join-Path $PSScriptRoot 'build'))
$ErrorActionPreference = 'Stop'
$vs = & "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe" -all -products * -property installationPath | Select-Object -Last 1
New-Item -ItemType Directory -Force $Out | Out-Null
$src = Join-Path $PSScriptRoot 'src'
$common = '/nologo /W4 /utf-8 /D_CRT_SECURE_NO_WARNINGS'
$cmd = @"
call "$vs\VC\Auxiliary\Build\vcvars64.bat" >nul
cl $common /std:c++17 /EHsc /Fo"$Out\\" /Fe"$Out\legacy-mediad.exe" "$src\mediad.cpp" "$src\subtitle.c" "$src\vendor_audio.c" || exit /b 1
cl $common /std:c++17 /EHsc /Fo"$Out\\" /Fe"$Out\client_demo.exe" "$src\client_demo.c" "$src\client.cpp" || exit /b 1
"@
$bat = Join-Path $Out 'build.cmd'
Set-Content -Path $bat -Value $cmd -Encoding ascii
cmd /c $bat
if ($LASTEXITCODE -ne 0) { throw 'build failed' }
"built: $Out\legacy-mediad.exe $Out\client_demo.exe"
