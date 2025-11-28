# Integration Test Execution Script (PowerShell)
# This script runs all integration tests for the One Stop Book application

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "One Stop Book - Integration Test Suite" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Test results tracking
$TestsPassed = 0
$TestsFailed = 0

# Function to print section headers
function Print-Section {
    param([string]$Title)
    Write-Host ""
    Write-Host "=========================================" -ForegroundColor Cyan
    Write-Host $Title -ForegroundColor Cyan
    Write-Host "=========================================" -ForegroundColor Cyan
    Write-Host ""
}

# Check prerequisites
Print-Section "Checking Prerequisites"

$goInstalled = Get-Command go -ErrorAction SilentlyContinue
$npmInstalled = Get-Command npm -ErrorAction SilentlyContinue
$dockerInstalled = Get-Command docker -ErrorAction SilentlyContinue

if (-not $goInstalled) {
    Write-Host "Error: Go is not installed" -ForegroundColor Red
    exit 1
}

if (-not $npmInstalled) {
    Write-Host "Error: Node.js/npm is not installed" -ForegroundColor Red
    exit 1
}

if (-not $dockerInstalled) {
    Write-Host "Error: Docker is not installed" -ForegroundColor Red
    exit 1
}

Write-Host "✓ All prerequisites met" -ForegroundColor Green

# Start test infrastructure
Print-Section "Starting Test Infrastructure"

Write-Host "Checking if services are running..."
$postgresRunning = docker ps | Select-String "ground_booking_postgres"

if (-not $postgresRunning) {
    Write-Host "Starting backend services..."
    Set-Location Backend
    docker compose up -d
    Write-Host "Waiting for services to be ready..."
    Start-Sleep -Seconds 30
    Set-Location ..
}

Write-Host "✓ Test infrastructure ready" -ForegroundColor Green

# Run Backend Integration Tests
Print-Section "Backend Integration Tests"

# Auth Service Tests
Write-Host "Running Auth Service Tests..."
Set-Location Backend\auth-service

$authTestResult = $?
go test -v .\integration_test\... -timeout 30s

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Auth Service tests passed" -ForegroundColor Green
    $TestsPassed++
} else {
    Write-Host "✗ Auth Service tests failed" -ForegroundColor Red
    $TestsFailed++
}

Set-Location ..\..

# Facility Service Tests
Write-Host ""
Write-Host "Running Facility Service Tests..."
Set-Location Backend\facility-service

go test -v .\integration_test\... -timeout 30s

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Facility Service tests passed" -ForegroundColor Green
    $TestsPassed++
} else {
    Write-Host "✗ Facility Service tests failed" -ForegroundColor Red
    $TestsFailed++
}

Set-Location ..\..

# Booking Service Tests
Write-Host ""
Write-Host "Running Booking Service Tests..."
Set-Location Backend\booking-service

go test -v .\integration_test\... -timeout 30s

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Booking Service tests passed" -ForegroundColor Green
    $TestsPassed++
} else {
    Write-Host "✗ Booking Service tests failed" -ForegroundColor Red
    $TestsFailed++
}

Set-Location ..\..

# Generate backend coverage report
Print-Section "Generating Backend Coverage Report"

Set-Location Backend

Write-Host "Collecting coverage data..."

# Auth service coverage
Set-Location auth-service
go test .\integration_test\... -coverprofile=coverage.out -covermode=atomic
go tool cover -html=coverage.out -o coverage.html
Write-Host "Auth service coverage report: auth-service\coverage.html"
Set-Location ..

# Facility service coverage
Set-Location facility-service
go test .\integration_test\... -coverprofile=coverage.out -covermode=atomic
go tool cover -html=coverage.out -o coverage.html
Write-Host "Facility service coverage report: facility-service\coverage.html"
Set-Location ..

# Booking service coverage
Set-Location booking-service
go test .\integration_test\... -coverprofile=coverage.out -covermode=atomic
go tool cover -html=coverage.out -o coverage.html
Write-Host "Booking service coverage report: booking-service\coverage.html"
Set-Location ..

Set-Location ..

# Run Frontend Integration Tests
Print-Section "Frontend Integration Tests"

Set-Location Frontend

Write-Host "Installing dependencies if needed..."
if (-not (Test-Path "node_modules")) {
    npm install
}

Write-Host ""
Write-Host "Running React Integration Tests..."

# Run tests with coverage
$env:CI = "true"
npm test -- --testPathPattern=integration --coverage --watchAll=false --silent

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Frontend integration tests passed" -ForegroundColor Green
    $TestsPassed++
} else {
    Write-Host "✗ Frontend integration tests failed" -ForegroundColor Red
    $TestsFailed++
}

Write-Host ""
Write-Host "Frontend coverage report: Frontend\coverage\index.html"

Set-Location ..

# Test Summary
Print-Section "Test Summary"

$TotalTests = $TestsPassed + $TestsFailed
Write-Host "Total Test Suites: $TotalTests"
Write-Host "Passed: $TestsPassed" -ForegroundColor Green
Write-Host "Failed: $TestsFailed" -ForegroundColor Red

if ($TestsFailed -eq 0) {
    Write-Host ""
    Write-Host "=========================================" -ForegroundColor Green
    Write-Host "  All Integration Tests Passed! ✓" -ForegroundColor Green
    Write-Host "=========================================" -ForegroundColor Green
    exit 0
} else {
    Write-Host ""
    Write-Host "=========================================" -ForegroundColor Red
    Write-Host "  Some Tests Failed ✗" -ForegroundColor Red
    Write-Host "=========================================" -ForegroundColor Red
    exit 1
}
