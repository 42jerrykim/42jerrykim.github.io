# 11·12편 재설계 비교. 원본(C++)과 재설계(Rust)에 같은 입력을 넣어 외부 출력을 비교한다.
# 실행: pwsh -File compare.ps1   (Windows는 MSVC Build Tools, Linux는 g++. 둘 다 rustc 필요). 다르면 종료 코드 1.
param([int]$Cases = 200, [string]$OutName = "s2-redesign")
$ErrorActionPreference = 'Stop'
if ($IsWindows) { $vs = & "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe" -all -products * -property installationPath | Select-Object -Last 1 }
$out = Join-Path ([IO.Path]::GetTempPath()) $OutName; New-Item -ItemType Directory -Force $out | Out-Null

function Build($dir) {
    if ($IsWindows) { $log = & "$PSScriptRoot\cpp.cmd" "$vs" "$PSScriptRoot\$dir\original.cpp" "$out\$dir-original.exe" }
    else { $log = g++ -std=c++17 -O1 -Wall -Wextra -Werror -o "$out/$dir-original.exe" "$PSScriptRoot/$dir/original.cpp" 2>&1 }
    if ($LASTEXITCODE -ne 0) { throw "C++ build failed: $dir`n$log" }
    rustc --edition 2021 -D warnings -o "$out/$dir-redesign.exe" "$PSScriptRoot/$dir/redesign.rs"
    if ($LASTEXITCODE -ne 0) { throw "Rust build failed: $dir" }
}
function Run($exe, $text) { @($text | & $exe) }
function Pick($rng, [string[]]$items) { $items[$rng.Next($items.Count)] }

rustc --version
Build "responsibility-and-type-redesign"
Build "data-flow-and-extension-redesign"
rustc --edition 2021 -D warnings --test -o "$out/dataflow-test.exe" "$PSScriptRoot/data-flow-and-extension-redesign/redesign.rs"
& "$out/dataflow-test.exe" -q | Select-String "test result" | ForEach-Object { "dataflow unit $($_.Line -replace ';.*finished.*','')" }

# 11편: 의도한 차이는 D1(종료 시 남은 세션의 디코더 반납 출력)뿐이어야 한다.
$rng = [Random]::new(7); $fail = 0; $d1 = 0
foreach ($case in 1..$Cases) {
    $text = (1..30 | ForEach-Object {
        $id = 1 + $rng.Next(4)
        switch (Pick $rng 'open','open','play','play','pause','close') {
            'open' { "open $(Pick $rng 'audio','video') $id" }
            default { "$_ $id" }
        }
    }) -join "`n"
    $a = Run "$out/responsibility-and-type-redesign-original.exe" $text
    $b = Run "$out/responsibility-and-type-redesign-redesign.exe" $text
    $same = $b.Count -ge $a.Count -and (($a -join "`n") -ceq (($b | Select-Object -First $a.Count) -join "`n"))
    $extra = @($b | Select-Object -Skip $a.Count)
    if (-not $same -or ($extra | Where-Object { $_ -notmatch '^decoder- ' })) { $fail++ } elseif ($extra) { $d1++ }
}
"types: cases=$Cases mismatch=$fail cases_with_D1=$d1"

# 12편: 명령마다 마지막 amp·osd(정착된 상태)가 같아야 한다. 원본의 일시적 제한 초과(D2)는 따로 센다.
function Blocks($lines) {
    $blocks = @(); foreach ($l in $lines) { if ($l.StartsWith('> ')) { $blocks += ,[Collections.Generic.List[string]]::new() }; $blocks[-1].Add($l) }; ,$blocks
}
function Settled($b) { "$($b[0])|$(@($b | Where-Object { $_ -like 'amp *' })[-1])|$(@($b | Where-Object { $_ -like 'osd *' })[-1])" }
$rng = [Random]::new(8); $fail08 = 0; $oldOver = 0; $newOver = 0
foreach ($case in 1..$Cases) {
    $cmds = @(1..30 | ForEach-Object {
        switch (Pick $rng 'set','set','set','mute','unmute','night') {
            'set' { "set $($rng.Next(101))" }
            'night' { "night $(Pick $rng 'on','off')" }
            default { $_ }
        }
    })
    $a = Blocks (Run "$out/data-flow-and-extension-redesign-original.exe" ($cmds -join "`n"))
    $b = Blocks (Run "$out/data-flow-and-extension-redesign-redesign.exe" ($cmds -join "`n"))
    $night = $false; $bad = $a.Count -ne $cmds.Count -or $b.Count -ne $cmds.Count
    for ($i = 0; -not $bad -and $i -lt $cmds.Count; $i++) {
        if ($cmds[$i] -like 'night *') { $night = $cmds[$i] -eq 'night on' }
        if ((Settled $a[$i]) -cne (Settled $b[$i])) { $bad = $true }
        if ($night) {
            $oldOver += @($a[$i] | Where-Object { $_ -match '^amp (\d+)$' -and [int]$Matches[1] -gt 30 }).Count
            $newOver += @($b[$i] | Where-Object { $_ -match '^amp (\d+)$' -and [int]$Matches[1] -gt 30 }).Count
        }
    }
    if ($bad) { $fail08++ }
}
"dataflow: cases=$Cases mismatch=$fail08 night_limit_violations original=$oldOver redesign=$newOver"
if ($fail -or $fail08 -or $newOver) { exit 1 }
