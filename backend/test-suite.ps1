# TenantHub Backend Verification & Automated Test Suite

$baseUrl = "http://localhost:8080"
$passed = 0
$failed = 0

function Assert-Condition($name, $condition, $details = "") {
    if ($condition) {
        Write-Host "[PASS] $name" -ForegroundColor Green
        $global:passed++
    } else {
        Write-Host "[FAIL] $name - $details" -ForegroundColor Red
        $global:failed++
    }
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " TenantHub Stage 1 - Multi-Tenant Backend Test Suite" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Health Check
try {
    $health = Invoke-RestMethod -Uri "$baseUrl/api/health" -Method Get
    Assert-Condition "Health Check Endpoint" ($health.status -eq "UP")
} catch {
    Assert-Condition "Health Check Endpoint" $false $_.Exception.Message
}

# 2. Super Admin Login
$superAdminToken = ""
try {
    $superLoginBody = @{
        email = "superadmin@tenantsaas.com"
        password = "SuperAdmin@123"
    } | ConvertTo-Json

    $superRes = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method Post -Body $superLoginBody -ContentType "application/json"
    $superAdminToken = $superRes.token
    Assert-Condition "Super Admin Login" ($superRes.token -ne $null -and $superRes.user.role -eq "SUPER_ADMIN")
} catch {
    Assert-Condition "Super Admin Login" $false $_.Exception.Message
}

# 3. Super Admin Platform Stats
try {
    $headers = @{ Authorization = "Bearer $superAdminToken" }
    $stats = Invoke-RestMethod -Uri "$baseUrl/api/administrator/stats" -Method Get -Headers $headers
    Assert-Condition "Super Admin Get Stats" ($stats -ne $null)
} catch {
    Assert-Condition "Super Admin Get Stats" $false $_.Exception.Message
}

# 4. Register Organization A (Org Admin A)
$randomSuffix = Get-Random -Minimum 1000 -Maximum 9999
$orgAAdminToken = ""
$orgAId = ""
try {
    $orgABody = @{
        organizationName = "Acme Corp $randomSuffix"
        name = "Alice Admin"
        email = "alice$randomSuffix@acme.com"
        password = "Password@123"
    } | ConvertTo-Json

    $orgARes = Invoke-RestMethod -Uri "$baseUrl/api/auth/register" -Method Post -Body $orgABody -ContentType "application/json"
    $orgAAdminToken = $orgARes.token
    $orgAId = $orgARes.user.organizationId
    Assert-Condition "Register Org A (Acme Corp)" ($orgARes.token -ne $null -and $orgARes.user.role -eq "ORG_ADMIN" -and $orgAId -ne $null)
} catch {
    Assert-Condition "Register Org A (Acme Corp)" $false $_.Exception.Message
}

# 5. Org Admin A - Create Employee A1
$empA1Id = ""
$empA1Email = "bob$randomSuffix@acme.com"
$empA1Password = "EmpPassword@123"
try {
    $headers = @{ Authorization = "Bearer $orgAAdminToken" }
    $empBody = @{
        name = "Bob Employee"
        email = $empA1Email
        password = $empA1Password
    } | ConvertTo-Json

    $empRes = Invoke-RestMethod -Uri "$baseUrl/api/employees" -Method Post -Body $empBody -Headers $headers -ContentType "application/json"
    $empA1Id = $empRes.id
    Assert-Condition "Org Admin A Creates Employee A1" ($empRes.id -ne $null -and $empRes.role -eq "EMPLOYEE" -and $empRes.organizationId -eq $orgAId)
} catch {
    Assert-Condition "Org Admin A Creates Employee A1" $false $_.Exception.Message
}

# 6. Org Admin A - Create Task A1 assigned to Employee A1
$taskA1Id = ""
try {
    $headers = @{ Authorization = "Bearer $orgAAdminToken" }
    $taskBody = @{
        title = "Develop Feature Alpha"
        description = "Implement Alpha component for Acme Corp"
        assignedTo = $empA1Id
    } | ConvertTo-Json

    $taskRes = Invoke-RestMethod -Uri "$baseUrl/api/tasks" -Method Post -Body $taskBody -Headers $headers -ContentType "application/json"
    $taskA1Id = $taskRes.id
    Assert-Condition "Org Admin A Creates Task A1" ($taskRes.id -ne $null -and $taskRes.organizationId -eq $orgAId -and $taskRes.status -eq "PENDING")
} catch {
    Assert-Condition "Org Admin A Creates Task A1" $false $_.Exception.Message
}

# 7. Register Organization B (Org Admin B)
$orgBAdminToken = ""
$orgBId = ""
try {
    $orgBBody = @{
        organizationName = "Beta Labs $randomSuffix"
        name = "Brian Admin"
        email = "brian$randomSuffix@betalabs.com"
        password = "Password@123"
    } | ConvertTo-Json

    $orgBRes = Invoke-RestMethod -Uri "$baseUrl/api/auth/register" -Method Post -Body $orgBBody -ContentType "application/json"
    $orgBAdminToken = $orgBRes.token
    $orgBId = $orgBRes.user.organizationId
    Assert-Condition "Register Org B (Beta Labs)" ($orgBRes.token -ne $null -and $orgBRes.user.role -eq "ORG_ADMIN" -and $orgBId -ne $null)
} catch {
    Assert-Condition "Register Org B (Beta Labs)" $false $_.Exception.Message
}

# 8. Org Admin B - Create Employee B1 & Task B1
$empB1Id = ""
$taskB1Id = ""
try {
    $headers = @{ Authorization = "Bearer $orgBAdminToken" }
    $empBody = @{
        name = "Charlie Employee"
        email = "charlie$randomSuffix@betalabs.com"
        password = "EmpPassword@123"
    } | ConvertTo-Json

    $empRes = Invoke-RestMethod -Uri "$baseUrl/api/employees" -Method Post -Body $empBody -Headers $headers -ContentType "application/json"
    $empB1Id = $empRes.id

    $taskBody = @{
        title = "Develop Feature Beta"
        description = "Implement Beta component for Beta Labs"
        assignedTo = $empB1Id
    } | ConvertTo-Json

    $taskRes = Invoke-RestMethod -Uri "$baseUrl/api/tasks" -Method Post -Body $taskBody -Headers $headers -ContentType "application/json"
    $taskB1Id = $taskRes.id
    Assert-Condition "Org Admin B Creates Employee B1 & Task B1" ($taskB1Id -ne $null -and $taskRes.organizationId -eq $orgBId)
} catch {
    Assert-Condition "Org Admin B Creates Employee B1 & Task B1" $false $_.Exception.Message
}

# ──────────────────────────────────────────────────────────
# 9. TENANT ISOLATION TESTS (MANDATORY SECURITY CHECKS)
# ──────────────────────────────────────────────────────────
Write-Host "`n--- Testing Multi-Tenant Data Isolation ---" -ForegroundColor Yellow

# Test 9a: Org Admin A attempts to GET Org B Task
try {
    $headers = @{ Authorization = "Bearer $orgAAdminToken" }
    $res = Invoke-RestMethod -Uri "$baseUrl/api/tasks/$taskB1Id" -Method Get -Headers $headers
    Assert-Condition "Tenant Isolation: Org Admin A accessing Task B1 directly" $false "Should have returned 404"
} catch {
    $is404 = $_.Exception.Response.StatusCode.value__ -eq 404
    Assert-Condition "Tenant Isolation: Org Admin A cannot access Task B1 (404 received)" $is404
}

# Test 9b: Org Admin A attempts to UPDATE Org B Task
try {
    $headers = @{ Authorization = "Bearer $orgAAdminToken" }
    $updateBody = @{ title = "Hacked Title" } | ConvertTo-Json
    $res = Invoke-RestMethod -Uri "$baseUrl/api/tasks/$taskB1Id" -Method Put -Body $updateBody -Headers $headers -ContentType "application/json"
    Assert-Condition "Tenant Isolation: Org Admin A updating Task B1 directly" $false "Should have returned 404"
} catch {
    $is404 = $_.Exception.Response.StatusCode.value__ -eq 404
    Assert-Condition "Tenant Isolation: Org Admin A cannot update Task B1 (404 received)" $is404
}

# Test 9c: Org Admin A attempts to DELETE Org B Task
try {
    $headers = @{ Authorization = "Bearer $orgAAdminToken" }
    $res = Invoke-RestMethod -Uri "$baseUrl/api/tasks/$taskB1Id" -Method Delete -Headers $headers
    Assert-Condition "Tenant Isolation: Org Admin A deleting Task B1 directly" $false "Should have returned 404"
} catch {
    $is404 = $_.Exception.Response.StatusCode.value__ -eq 404
    Assert-Condition "Tenant Isolation: Org Admin A cannot delete Task B1 (404 received)" $is404
}

# Test 9d: Org Admin A attempts to GET Org B Employee
try {
    $headers = @{ Authorization = "Bearer $orgAAdminToken" }
    $res = Invoke-RestMethod -Uri "$baseUrl/api/employees/$empB1Id" -Method Get -Headers $headers
    Assert-Condition "Tenant Isolation: Org Admin A accessing Employee B1" $false "Should have returned 404"
} catch {
    $is404 = $_.Exception.Response.StatusCode.value__ -eq 404
    Assert-Condition "Tenant Isolation: Org Admin A cannot access Employee B1 (404 received)" $is404
}

# Test 9e: Org Admin A listing tasks sees only Org A tasks
try {
    $headers = @{ Authorization = "Bearer $orgAAdminToken" }
    $tasks = Invoke-RestMethod -Uri "$baseUrl/api/tasks" -Method Get -Headers $headers
    $hasOrgBTask = ($tasks | Where-Object { $_.id -eq $taskB1Id }).Count -gt 0
    Assert-Condition "Tenant Isolation: Org Admin A list tasks does NOT include Org B tasks" (-not $hasOrgBTask)
} catch {
    Assert-Condition "Tenant Isolation: Org Admin A list tasks" $false $_.Exception.Message
}

# ──────────────────────────────────────────────────────────
# 10. EMPLOYEE WORKFLOW & PERMISSION TESTS
# ──────────────────────────────────────────────────────────
Write-Host "`n--- Testing Employee Workflow & RBAC ---" -ForegroundColor Yellow

$empA1Token = ""
try {
    $empLoginBody = @{
        email = $empA1Email
        password = $empA1Password
    } | ConvertTo-Json

    $empLoginRes = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method Post -Body $empLoginBody -ContentType "application/json"
    $empA1Token = $empLoginRes.token
    Assert-Condition "Employee A1 Login" ($empLoginRes.token -ne $null -and $empLoginRes.user.role -eq "EMPLOYEE")
} catch {
    Assert-Condition "Employee A1 Login" $false $_.Exception.Message
}

# Employee A1 lists tasks (Assigned-only visibility)
try {
    $headers = @{ Authorization = "Bearer $empA1Token" }
    $empTasks = Invoke-RestMethod -Uri "$baseUrl/api/tasks" -Method Get -Headers $headers
    $containsOnlyAssigned = ($empTasks.Count -ge 1) -and (($empTasks | Where-Object { $_.assignedTo -ne $empA1Id }).Count -eq 0)
    Assert-Condition "Employee Task Visibility (Assigned-Only)" $containsOnlyAssigned
} catch {
    Assert-Condition "Employee Task Visibility" $false $_.Exception.Message
}

# Employee A1 updates task status, notes, submission link
try {
    $headers = @{ Authorization = "Bearer $empA1Token" }
    $updateBody = @{
        status = "IN_PROGRESS"
        submissionNotes = "Started working on Alpha component"
        submissionLink = "https://github.com/orgA/repo/pull/1"
    } | ConvertTo-Json

    $updatedTask = Invoke-RestMethod -Uri "$baseUrl/api/tasks/$taskA1Id" -Method Put -Body $updateBody -Headers $headers -ContentType "application/json"
    $isUpdated = $updatedTask.status -eq "IN_PROGRESS" -and $updatedTask.submissionNotes -eq "Started working on Alpha component"
    Assert-Condition "Employee Updates Task Progress & Notes" $isUpdated
} catch {
    Assert-Condition "Employee Updates Task Progress" $false $_.Exception.Message
}

# Employee A1 completes task
try {
    $headers = @{ Authorization = "Bearer $empA1Token" }
    $completeBody = @{
        status = "COMPLETED"
        submissionNotes = "Completed and tested successfully."
        submissionLink = "https://github.com/orgA/repo/pull/1"
    } | ConvertTo-Json

    $completedTask = Invoke-RestMethod -Uri "$baseUrl/api/tasks/$taskA1Id" -Method Put -Body $completeBody -Headers $headers -ContentType "application/json"
    Assert-Condition "Employee Completes Task" ($completedTask.status -eq "COMPLETED")
} catch {
    Assert-Condition "Employee Completes Task" $false $_.Exception.Message
}

# ──────────────────────────────────────────────────────────
# 11. RBAC RESTRICTION TESTS
# ──────────────────────────────────────────────────────────
Write-Host "`n--- Testing RBAC Restrictions ---" -ForegroundColor Yellow

# Test: Employee cannot create a task
try {
    $headers = @{ Authorization = "Bearer $empA1Token" }
    $taskBody = @{ title = "Emp Task"; description = "Valid Description Length"; assignedTo = $empA1Id } | ConvertTo-Json
    $res = Invoke-RestMethod -Uri "$baseUrl/api/tasks" -Method Post -Body $taskBody -Headers $headers -ContentType "application/json"
    Assert-Condition "RBAC: Employee cannot create tasks" $false "Expected 403 Forbidden"
} catch {
    $is403 = $_.Exception.Response.StatusCode.value__ -eq 403
    Assert-Condition "RBAC: Employee cannot create tasks (403 Forbidden)" $is403
}

# Test: Employee cannot delete a task
try {
    $headers = @{ Authorization = "Bearer $empA1Token" }
    $res = Invoke-RestMethod -Uri "$baseUrl/api/tasks/$taskA1Id" -Method Delete -Headers $headers
    Assert-Condition "RBAC: Employee cannot delete tasks" $false "Expected 403 Forbidden"
} catch {
    $is403 = $_.Exception.Response.StatusCode.value__ -eq 403
    Assert-Condition "RBAC: Employee cannot delete tasks (403 Forbidden)" $is403
}

# Test: Org Admin cannot access Super Admin endpoint
try {
    $headers = @{ Authorization = "Bearer $orgAAdminToken" }
    $res = Invoke-RestMethod -Uri "$baseUrl/api/administrator/stats" -Method Get -Headers $headers
    Assert-Condition "RBAC: Org Admin cannot access Super Admin stats" $false "Expected 403 Forbidden"
} catch {
    $is403 = $_.Exception.Response.StatusCode.value__ -eq 403
    Assert-Condition "RBAC: Org Admin cannot access Super Admin stats (403 Forbidden)" $is403
}

# Test: Unauthenticated request to protected endpoint
try {
    $res = Invoke-RestMethod -Uri "$baseUrl/api/tasks" -Method Get
    Assert-Condition "RBAC: Unauthenticated request rejected" $false "Expected 403/401"
} catch {
    $isAuthError = $_.Exception.Response.StatusCode.value__ -in @(401, 403)
    Assert-Condition "RBAC: Unauthenticated request rejected ($($_.Exception.Response.StatusCode.value__))" $isAuthError
}

# ──────────────────────────────────────────────────────────
# Summary
# ──────────────────────────────────────────────────────────
Write-Host "`n==========================================================" -ForegroundColor Cyan
Write-Host " Test Execution Completed: $passed Passed, $failed Failed" -ForegroundColor $(if ($failed -eq 0) { "Green" } else { "Red" })
Write-Host "==========================================================" -ForegroundColor Cyan
