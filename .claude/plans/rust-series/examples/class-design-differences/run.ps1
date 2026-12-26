# C++/Rust 클래스 설계 차이 재현. 실행: pwsh -File run.ps1  (Windows는 MSVC Build Tools, Linux는 g++. 둘 다 rustc 필요)
# 컴파일이 실패해야 하는 예제가 컴파일되거나, 되어야 하는 예제가 안 되면 종료 코드 1.
if ($IsWindows) { $vs = & "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe" -all -products * -property installationPath | Select-Object -Last 1 }
$unexpected = 0
$out = Join-Path ([IO.Path]::GetTempPath()) "class-design-differences"; New-Item -ItemType Directory -Force $out | Out-Null
Push-Location $PSScriptRoot
rustc --version
foreach ($n in "drop_order","ctor_virtual","self_ref") {
  "== cpp $n"
  if ($IsWindows) { & "$PSScriptRoot\cpp.cmd" "$vs" $n "$out" }
  else { g++ -std=c++17 -o "$out/$n-cpp.exe" "$PSScriptRoot/$n.cpp"; if ($LASTEXITCODE -eq 0) { & "$out/$n-cpp.exe" } else { "UNEXPECTED: $n.cpp failed to build"; $unexpected++ } }
}
foreach ($n in "drop_order","self_ref","friend_ok") {
  "== rust $n"; rustc --edition 2021 -o "$out/$n-rs.exe" "$n.rs"; if ($LASTEXITCODE -eq 0) { & "$out/$n-rs.exe" } else { "UNEXPECTED: $n.rs failed to build"; $unexpected++ }
}
foreach ($n in "friend_err","overload_err","moved_err","cell_sync_err","specialization_err") {
  "== rust (must fail) $n"
  $msg = rustc --edition 2021 --emit=metadata -o "$out/$n.rmeta" "$n.rs" 2>&1; $code = $LASTEXITCODE
  $msg | Select-String "^error" | Select-Object -First 1 | ForEach-Object Line
  if ($code -eq 0) { "UNEXPECTED: $n compiled"; $unexpected++ }
}
Pop-Location
# 마지막 rustc의 실패(의도한 것)가 종료 코드로 새지 않게 명시한다.
exit ($unexpected ? 1 : 0)
