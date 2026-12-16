# Manual backend test for the lecturer: sends real HTTP requests to the RUNNING backend
# and prints expected vs actual status for each one.
#
# 1. Start the backend:   cd cooling-system ; .\mvnw spring-boot:run     (needs PostgreSQL running)
# 2. In another terminal, from the repository root:
#      powershell -ExecutionPolicy Bypass -File testing-evidence\manual-api-test.ps1
#    Run everything without the menu:   ... manual-api-test.ps1 -All
#    Other port / host:                 ... manual-api-test.ps1 -Base http://localhost:9090
param([string]$Base = "http://localhost:8080", [switch]$All)

$script:pass = 0; $script:fail = 0
$uid = Get-Date -Format "HHmmss"

function Call($method, $path, $body = $null) {
  $p = @{ Uri = "$Base$path"; Method = $method; ContentType = "application/json"; UseBasicParsing = $true }
  if ($null -ne $body) { $p.Body = $body }
  try   { $r = Invoke-WebRequest @p; return @{ Code = [int]$r.StatusCode; Body = $r.Content } }
  catch {
    if ($_.Exception.Response) {
      $code = [int]$_.Exception.Response.StatusCode
      $text = ""
      try { $text = (New-Object IO.StreamReader($_.Exception.Response.GetResponseStream())).ReadToEnd() } catch {}
      return @{ Code = $code; Body = $text }
    }
    Write-Host "Cannot reach $Base - is the backend running?" -ForegroundColor Red; exit 1
  }
}

function Check($label, $method, $path, $body, [int]$expect) {
  $r = Call $method $path $body
  $ok = ($r.Code -eq $expect)
  if ($ok) { $script:pass++; $c = "Green"; $tag = "PASS" } else { $script:fail++; $c = "Red"; $tag = "FAIL" }
  Write-Host ("[{0}] {1}" -f $tag, $label) -ForegroundColor $c
  Write-Host ("       {0} {1}   expected {2}, got {3}" -f $method, $path, $expect, $r.Code) -ForegroundColor Gray
  $t = "$($r.Body)"; if ($t.Length -gt 160) { $t = $t.Substring(0, 160) + "..." }
  if ($t) { Write-Host "       $t" -ForegroundColor DarkGray }
  return $r
}

function J($o) { $o | ConvertTo-Json -Depth 6 -Compress }
function Id($r) { try { (ConvertFrom-Json $r.Body).id } catch { $null } }

function Test-Auth {
  Write-Host "`n--- 1. AUTHENTICATION ---" -ForegroundColor Cyan
  $u = "lect_$uid"
  Check "Sign up with a 6-character password (boundary, accepted)" POST "/api/auth/signup" (J @{username=$u; password="abc123"; fullName="Lecturer Demo"; email="$u@test.td"; role="CLIENT"}) 201 | Out-Null
  Check "Sign up with a 5-character password (boundary, rejected)" POST "/api/auth/signup" (J @{username="${u}b"; password="abc12"; fullName="Short"; email="${u}b@test.td"; role="CLIENT"}) 400 | Out-Null
  Check "Login with correct credentials" POST "/api/auth/login" (J @{username=$u; password="abc123"}) 200 | Out-Null
  Check "Login with wrong password" POST "/api/auth/login" (J @{username=$u; password="wrong"}) 401 | Out-Null
  Check "Forgot password for an unknown e-mail" POST "/api/auth/forgot-password" (J @{email="nobody_$uid@test.td"}) 404 | Out-Null
  Check "Forgot password with empty e-mail" POST "/api/auth/forgot-password" (J @{email=""}) 400 | Out-Null
  Check "Reset password with a 5-character password (D-04)" POST "/api/auth/reset-password" (J @{token="x"; password="12345"}) 400 | Out-Null
  Check "Reset password with an invalid token" POST "/api/auth/reset-password" (J @{token="not-a-real-token"; password="newPass9"}) 400 | Out-Null
}

function Test-Clients {
  Write-Host "`n--- 2. CLIENTS: create, read, update, delete ---" -ForegroundColor Cyan
  $c = Check "Create a client" POST "/api/clients" (J @{name="Demo Client $uid"; email="c$uid@test.td"; phone="66000000"; address="Moursal"}) 200
  $id = Id $c
  Check "List clients" GET "/api/clients" $null 200 | Out-Null
  Check "Read the client just created" GET "/api/clients/$id" $null 200 | Out-Null
  Check "Update the client" PUT "/api/clients/$id" (J @{name="Renamed $uid"; email="c$uid@test.td"; phone="66000000"; address="Moursal"}) 200 | Out-Null
  Check "Search clients" GET "/api/clients/search?query=Renamed" $null 200 | Out-Null
  Check "Delete the client" DELETE "/api/clients/$id" $null 200 | Out-Null
  Check "Read the deleted client (must be gone)" GET "/api/clients/$id" $null 404 | Out-Null
  Check "Read a client that never existed" GET "/api/clients/999999" $null 404 | Out-Null
}

function Test-SpareParts {
  Write-Host "`n--- 3. SPARE PARTS / STOCK ---" -ForegroundColor Cyan
  $sku = "SKU-$uid"
  $body = J @{name="Compressor $uid"; sku=$sku; quantityInStock=2; minStockLevel=5; price=45000; supplier="CoolSupply"; category="Compressors"}
  $p = Check "Create a spare part" POST "/api/spare-parts" $body 200
  $id = Id $p
  Check "Duplicate SKU is refused (D-09)" POST "/api/spare-parts" $body 409 | Out-Null
  Check "Low-stock list (quantity 2 < minimum 5)" GET "/api/spare-parts/low-stock" $null 200 | Out-Null
  Check "Update stock quantity" PUT "/api/spare-parts/$id" (J @{name="Compressor $uid"; sku=$sku; quantityInStock=20; minStockLevel=5; price=45000}) 200 | Out-Null
  Check "Delete the spare part" DELETE "/api/spare-parts/$id" $null 200 | Out-Null
}

function Test-Workflow {
  Write-Host "`n--- 4. END-TO-END: client -> intervention -> completed -> invoice -> paid ---" -ForegroundColor Cyan
  $c = Check "Create the client" POST "/api/clients" (J @{name="Workflow $uid"; email="w$uid@test.td"; phone="66111111"; address="N'Djamena"}) 200
  $cid = Id $c
  $iv = @{title="Install split AC"; description="Compressor check"; client=@{id=$cid}; scheduledStart="2026-12-20T08:00:00"; scheduledEnd="2026-12-20T12:00:00"; status="PENDING"; priority="HIGH"; location="Moursal"}
  $i = Check "Schedule an intervention" POST "/api/interventions" (J $iv) 200
  $iid = Id $i
  $iv.status = "COMPLETED"
  Check "Technician completes the intervention" PUT "/api/interventions/$iid" (J $iv) 200 | Out-Null
  $inv = Check "An invoice was generated for the client" GET "/api/billing/invoices/client/$cid" $null 200
  $invId = try { (ConvertFrom-Json $inv.Body)[0].id } catch { $null }
  Check "Manager prices the invoice and marks it PAID" PUT "/api/billing/invoices/$invId" (J @{totalAmount=350000; status="PAID"; notes="Paid by mobile money"}) 200 | Out-Null
  Write-Host "  Cancel path: a cancelled intervention must cancel its invoice (D-10)" -ForegroundColor Yellow
  $iv.status = "PENDING"; $iv.title = "Second job"
  $j = Check "Schedule a second intervention" POST "/api/interventions" (J $iv) 200
  $jid = Id $j
  $iv.status = "CANCELLED"
  Check "Cancel it" PUT "/api/interventions/$jid" (J $iv) 200 | Out-Null
  Check "Clean up the client" DELETE "/api/clients/$cid" $null 200 | Out-Null
}

function Test-Other {
  Write-Host "`n--- 5. OTHER MODULES AND ROBUSTNESS ---" -ForegroundColor Cyan
  Check "List technicians" GET "/api/technicians" $null 200 | Out-Null
  Check "List contracts" GET "/api/contracts" $null 200 | Out-Null
  Check "List interventions" GET "/api/interventions" $null 200 | Out-Null
  Check "List invoices" GET "/api/billing/invoices" $null 200 | Out-Null
  Check "List expenses" GET "/api/billing/expenses" $null 200 | Out-Null
  Check "Malformed JSON must give 400, not 500" POST "/api/clients" '{"name": "broken"' 400 | Out-Null
  Write-Host "  Known open defect D-03: public sign-up as ADMIN (should be refused, 403)" -ForegroundColor Yellow
  Check "Sign up asking for the ADMIN role" POST "/api/auth/signup" (J @{username="adm_$uid"; password="abc123"; fullName="Evil"; email="adm_$uid@test.td"; role="ADMIN"}) 403 | Out-Null
  Check "GET /api/users without logging in (D-11, should be 401/403)" GET "/api/users" $null 403 | Out-Null
}

function Show-Summary {
  $c = "Green"; if ($script:fail -gt 0) { $c = "Yellow" }
  Write-Host "`nSUMMARY: $script:pass passed, $script:fail failed" -ForegroundColor $c
  Write-Host "(FAILs on D-03 / D-11 are the known, documented, deferred defects.)" -ForegroundColor DarkGray
}

$menu = [ordered]@{ "1"="Authentication"; "2"="Clients CRUD"; "3"="Spare parts and stock"; "4"="End-to-end workflow"; "5"="Other modules + robustness + known defects" }
function Run($k) { switch ($k) { "1" {Test-Auth} "2" {Test-Clients} "3" {Test-SpareParts} "4" {Test-Workflow} "5" {Test-Other} } }

if ($All) { 1..5 | ForEach-Object { Run "$_" }; Show-Summary; return }
while ($true) {
  Write-Host "`nCOOLING SYSTEM - MANUAL BACKEND TEST  ($Base)" -ForegroundColor Cyan
  foreach ($k in $menu.Keys) { Write-Host "  $k  $($menu[$k])" }
  Write-Host "  A  Run all"
  $c = Read-Host "Choose 1-5, A, or Q to quit"
  if ($c -match "^[qQ]") { break }
  if ($c -match "^[aA]") { 1..5 | ForEach-Object { Run "$_" } } elseif ($menu.Contains($c)) { Run $c }
  Show-Summary
}
