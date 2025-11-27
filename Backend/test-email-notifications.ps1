# Email Notification Feature Test Script
Write-Host "========================================"  -ForegroundColor Cyan
Write-Host "Email Notification Feature Test" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:8000/api/v1"

# Test 1: Check services
Write-Host "[TEST 1] Checking services..." -ForegroundColor Yellow
try {
    Invoke-RestMethod -Uri "http://localhost:8000/health" -Method GET | Out-Null
    Write-Host "✓ Services are running" -ForegroundColor Green
}
catch {
    Write-Host "✗ Services not responding" -ForegroundColor Red
    exit 1
}

# Test 2: Check email service
Write-Host ""
Write-Host "[TEST 2] Checking email service status..." -ForegroundColor Yellow
$emailLogs = docker logs booking-service --tail 50 2>&1 | Select-String "EMAIL"
$enabled = $emailLogs | Select-String "Email service initialized"

if ($enabled) {
    Write-Host "✓ Email service is ENABLED" -ForegroundColor Green
    Write-Host "  $enabled" -ForegroundColor Gray
}
else {
    Write-Host "✗ Email service is DISABLED" -ForegroundColor Red
    exit 1
}

# Test 3: Try to login
Write-Host ""
Write-Host "[TEST 3] Attempting login..." -ForegroundColor Yellow

$loginBody = '{"email":"user@test.com","password":"password123"}'
$token = $null

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -ContentType "application/json" -Body $loginBody
    $token = $response.data.token
    Write-Host "✓ Login successful" -ForegroundColor Green
}
catch {
    Write-Host "⚠ Default login failed, trying to create new user..." -ForegroundColor Yellow
    
    $testEmail = "test$(Get-Date -Format 'HHmmss')@example.com"
    $registerBody = "{`"name`":`"Test User`",`"email`":`"$testEmail`",`"password`":`"Test123!`",`"role`":`"user`"}"
    
    try {
        Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method POST -ContentType "application/json" -Body $registerBody | Out-Null
        $loginNew = "{`"email`":`"$testEmail`",`"password`":`"Test123!`"}"
        $response = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -ContentType "application/json" -Body $loginNew
        $token = $response.data.token
        Write-Host "✓ New user created and logged in" -ForegroundColor Green
    }
    catch {
        Write-Host "✗ Could not authenticate" -ForegroundColor Red
        exit 1
    }
}

# Test 4: Get facilities
Write-Host ""
Write-Host "[TEST 4] Getting facilities..." -ForegroundColor Yellow

$authHeaders = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

try {
    $facilities = Invoke-RestMethod -Uri "$baseUrl/facilities" -Method GET -Headers $authHeaders
    
    if ($facilities.data -and $facilities.data.Count -gt 0) {
        $facilityId = $facilities.data[0].id
        $facilityName = $facilities.data[0].name
        Write-Host "✓ Found facility: $facilityName (ID: $facilityId)" -ForegroundColor Green
    }
    else {
        Write-Host "✗ No facilities available" -ForegroundColor Red
        exit 1
    }
}
catch {
    Write-Host "✗ Could not fetch facilities" -ForegroundColor Red
    exit 1
}

# Test 5: Create booking (triggers email)
Write-Host ""
Write-Host "[TEST 5] Creating booking (should trigger emails)..." -ForegroundColor Yellow

$tomorrow = (Get-Date).AddDays(1).ToString("yyyy-MM-dd")
$bookingBody = "{`"facility_id`":$facilityId,`"date`":`"$tomorrow`",`"time_slot`":`"10:00 - 11:00`",`"notes`":`"Test booking for email`"}"

try {
    $booking = Invoke-RestMethod -Uri "$baseUrl/bookings" -Method POST -Headers $authHeaders -ContentType "application/json" -Body $bookingBody
    $bookingId = $booking.data.id
    
    Write-Host "✓ Booking created (ID: $bookingId)" -ForegroundColor Green
    Write-Host "  Facility: $($booking.data.facility_name)" -ForegroundColor Gray
    Write-Host "  Date: $($booking.data.date)" -ForegroundColor Gray
    Write-Host "  Time: $($booking.data.time_slot)" -ForegroundColor Gray
    Write-Host "  Status: $($booking.data.status)" -ForegroundColor Gray
}
catch {
    Write-Host "✗ Booking creation failed" -ForegroundColor Red
    exit 1
}

# Test 6: Check for email logs
Write-Host ""
Write-Host "[TEST 6] Checking email logs..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

$recentLogs = docker logs booking-service --tail 100 --since 30s 2>&1
$emailActivity = $recentLogs | Select-String "EMAIL"

if ($emailActivity) {
    Write-Host "✓ Email activity detected:" -ForegroundColor Green
    $emailActivity | ForEach-Object {
        if ($_ -match "sent successfully") {
            Write-Host "  ✓ $_" -ForegroundColor Green
        }
        elseif ($_ -match "Failed") {
            Write-Host "  ✗ $_" -ForegroundColor Red
        }
        else {
            Write-Host "  • $_" -ForegroundColor Gray
        }
    }
}
else {
    Write-Host "⚠ No email logs found (might be async)" -ForegroundColor Yellow
}

# Summary
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Test Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Booking ID: $bookingId" -ForegroundColor White
Write-Host ""
Write-Host "Expected emails:" -ForegroundColor Yellow
Write-Host "  1. User confirmation email" -ForegroundColor White
Write-Host "  2. Admin notification email" -ForegroundColor White
Write-Host ""
Write-Host "Check Resend dashboard: https://resend.com/emails" -ForegroundColor Cyan
Write-Host "View logs: docker logs booking-service -f" -ForegroundColor Cyan
Write-Host ""
