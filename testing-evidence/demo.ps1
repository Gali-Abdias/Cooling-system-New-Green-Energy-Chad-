# Live testing demo. From the repository root:
#   powershell -ExecutionPolicy Bypass -File testing-evidence\demo.ps1
# One demo without the menu:  ... demo.ps1 -Demo 2
param([string]$Demo = "")

$root  = Split-Path -Parent $PSScriptRoot
$app   = Join-Path $root "cooling-system"
$tests = Join-Path $app "src\test\java\com\newgreenenergy\cooling_system"

$demos = [ordered]@{
  "1" = @{ Title="Unit test, white-box: login logic (UT-007, UT-008)"; File="unit\UserServiceTest.java"; Ids=@("UT007","UT008"); Filter="UserServiceTest#UT007*+UT008*"; Expect="2 run, 0 failures" }
  "2" = @{ Title="Functional test, boundary value: 6 and 5 characters (FT-016, FT-017)"; File="functional\AuthFunctionalTest.java"; Ids=@("FT016","FT017"); Filter="AuthFunctionalTest#FT016*+FT017*"; Expect="2 run, 0 failures" }
  "3" = @{ Title="Integration test: cancelled intervention cancels its invoice (IT-007)"; File="integration\IntegrationTest.java"; Ids=@("IT007"); Filter="IntegrationTest#IT007*"; Expect="1 run, 0 failures" }
  "4" = @{ Title="System test: sign-up to paid invoice (ST-001)"; File="system\SystemApiTest.java"; Ids=@("ST001"); Filter="SystemApiTest#ST001*"; Expect="1 run, 0 failures" }
  "5" = @{ Title="Known defect D-03: public sign-up as ADMIN (FT-011)"; File="functional\AuthFunctionalTest.java"; Ids=@("FT011"); Filter="AuthFunctionalTest#FT011*"; Expect="1 run, 1 FAILURE (known, deferred defect)" }
  "6" = @{ Title="Regression: the complete suite"; File=""; Ids=@(); Filter=""; Expect="103 run, 2 failures (FT-011 = D-03, ST-007 = D-11)" }
}

function Show-TestCode($file, $id) {
  $printing = $false
  foreach ($line in [IO.File]::ReadAllLines((Join-Path $tests $file))) {
    if ($line -match "void $id") { $printing = $true }
    if ($printing) {
      Write-Host $line -ForegroundColor Gray
      if ($line -eq "    }") { Write-Host ""; return }
    }
  }
}

function Start-Demo($key) {
  $d = $demos[$key]
  Write-Host "`n=== Demo $key - $($d.Title)" -ForegroundColor Cyan
  foreach ($id in $d.Ids) { Show-TestCode $d.File $id }
  Write-Host "Expected: $($d.Expect)" -ForegroundColor Yellow
  if (-not $Demo) { Read-Host "Explain the code, then press Enter to run" | Out-Null }
  Push-Location $app
  try {
    $mvnArgs = @("test")
    if ($d.Filter) { $mvnArgs += "-Dtest=$($d.Filter)" }
    Write-Host "> .\mvnw $($mvnArgs -join ' ')`nRunning..."
    $out = & .\mvnw.cmd @mvnArgs | ForEach-Object { "$_" -replace "\x1b\[[0-9;]*m", "" }
  } finally { Pop-Location }
  $out | Where-Object { $_ -match "^\[ERROR\]\s+\w+\.\w+:\d+" } | Select-Object -Unique | ForEach-Object { Write-Host $_ -ForegroundColor Red }
  $sum = $out | Where-Object { $_ -match "Tests run: \d+, Failures: \d+, Errors: \d+, Skipped: \d+\s*$" } | Select-Object -Last 1
  if (-not $sum) { Write-Host "No test result. Last output:" -ForegroundColor Red; $out | Select-Object -Last 15; return }
  $color = "Green"; if ($sum -notmatch "Failures: 0, Errors: 0") { $color = "Red" }
  Write-Host "RESULT   $($sum -replace '^\[\w+\]\s*','')" -ForegroundColor $color
  Write-Host "Expected $($d.Expect)" -ForegroundColor Yellow
}

if ($Demo) { Start-Demo $Demo; return }
while ($true) {
  Write-Host "`nCOOLING SYSTEM - TESTING DEMO" -ForegroundColor Cyan
  foreach ($k in $demos.Keys) { Write-Host "  $k  $($demos[$k].Title)" }
  $c = Read-Host "Choose 1-6, or Q to quit"
  if ($c -match "^[qQ]") { break }
  if ($demos.Contains($c)) { Start-Demo $c }
}
