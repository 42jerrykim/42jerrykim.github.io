# C++/Rust 클래스 설계 차이 재현. 실행: pwsh -File run.ps1  (Windows, MSVC Build Tools + rustc)
$vs = & "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe" -all -products * -property installationPath | Select-Object -Last 1
$out = Join-Path ([IO.Path]::GetTempPath()) "class-design-differences"; New-Item -ItemType Directory -Force $out | Out-Null
Push-Location $PSScriptRoot
rustc --version
foreach ($n in "drop_order","ctor_virtual","self_ref") {
  "== cpp $n"; & "$PSScriptRoot\cpp.cmd" "$vs" $n "$out"
}
foreach ($n in "drop_order","self_ref","friend_ok") {
  "== rust $n"; rustc --edition 2021 -o "$out\$n-rs.exe" "$n.rs"; if ($LASTEXITCODE -eq 0) { & "$out\$n-rs.exe" }
}
foreach ($n in "friend_err","overload_err","moved_err","cell_sync_err","specialization_err") {
  "== rust (must fail) $n"; rustc --edition 2021 --emit=metadata -o "$out\$n.rmeta" "$n.rs" 2>&1 | Select-String "^error" | Select-Object -First 1 | ForEach-Object Line
}
Pop-Location
