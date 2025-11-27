# Snyk Security Testing Script for One Stop Book
# This script runs comprehensive Snyk security tests on all components

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("all", "frontend", "backend", "containers", "iac")]
    [string]$Component = "all",
    
    [Parameter(Mandatory=$false)]
    [ValidateSet("low", "medium", "high", "critical")]
    [string]$SeverityThreshold = "high",
    
    [Parameter(Mandatory=$false)]
    [switch]$GenerateReports,
    
    [Parameter(Mandatory=$false)]
    [switch]$Monitor
)

$ErrorActionPreference = "Continue"
$ProjectRoot = $PSScriptRoot

Write-Host "=================================" -ForegroundColor Cyan
Write-Host "  Snyk Security Testing Suite   " -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""

# Function to check if Snyk is installed
function Test-SnykInstalled {
    try {
        $snykVersion = snyk --version 2>&1
        Write-Host "✓ Snyk CLI found: $snykVersion" -ForegroundColor Green
        return $true
    }
    catch {
        Write-Host "✗ Snyk CLI not found. Please install: npm install -g snyk" -ForegroundColor Red
        return $false
    }
}

# Function to check Snyk authentication
function Test-SnykAuth {
    try {
        snyk auth whoami 2>&1 | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✓ Snyk authenticated" -ForegroundColor Green
            return $true
        }
    }
    catch {
        Write-Host "✗ Snyk not authenticated. Please run: snyk auth" -ForegroundColor Yellow
        return $false
    }
}

# Function to test frontend
function Test-Frontend {
    Write-Host "`n📦 Testing Frontend Dependencies..." -ForegroundColor Cyan
    Write-Host "=================================" -ForegroundColor Cyan
    
    Push-Location "$ProjectRoot\Frontend"
    
    try {
        Write-Host "Running Snyk test on package.json..." -ForegroundColor Yellow
        snyk test --severity-threshold=$SeverityThreshold --file=package.json
        
        if ($GenerateReports) {
            Write-Host "Generating HTML report..." -ForegroundColor Yellow
            snyk test --json | snyk-to-html -o snyk-frontend-report.html
            Write-Host "✓ Report saved: Frontend/snyk-frontend-report.html" -ForegroundColor Green
        }
        
        if ($Monitor) {
            Write-Host "Monitoring project on Snyk dashboard..." -ForegroundColor Yellow
            snyk monitor --project-name="One-Stop-Book-Frontend"
        }
    }
    catch {
        Write-Host "✗ Frontend test failed" -ForegroundColor Red
    }
    finally {
        Pop-Location
    }
}

# Function to test backend services
function Test-Backend {
    Write-Host "`n🔧 Testing Backend Services..." -ForegroundColor Cyan
    Write-Host "=================================" -ForegroundColor Cyan
    
    $services = @("auth-service", "booking-service", "facility-service", "api-gateway")
    
    foreach ($service in $services) {
        Write-Host "`nTesting $service..." -ForegroundColor Yellow
        Push-Location "$ProjectRoot\Backend\$service"
        
        try {
            snyk test --severity-threshold=$SeverityThreshold --file=go.mod
            
            if ($GenerateReports) {
                snyk test --json | snyk-to-html -o "snyk-$service-report.html"
                Write-Host "✓ Report saved: Backend/$service/snyk-$service-report.html" -ForegroundColor Green
            }
            
            if ($Monitor) {
                snyk monitor --project-name="One-Stop-Book-$service"
            }
        }
        catch {
            Write-Host "✗ $service test failed" -ForegroundColor Red
        }
        finally {
            Pop-Location
        }
    }
}

# Function to test containers
function Test-Containers {
    Write-Host "`n🐳 Testing Docker Containers..." -ForegroundColor Cyan
    Write-Host "=================================" -ForegroundColor Cyan
    
    $services = @("auth-service", "booking-service", "facility-service", "api-gateway")
    
    foreach ($service in $services) {
        Write-Host "`nBuilding and testing $service container..." -ForegroundColor Yellow
        
        Push-Location "$ProjectRoot\Backend\$service"
        
        try {
            # Build Docker image
            Write-Host "Building Docker image..." -ForegroundColor Gray
            docker build -t "${service}:snyk-test" . -q
            
            if ($LASTEXITCODE -eq 0) {
                # Test container
                snyk container test "${service}:snyk-test" --file=Dockerfile --severity-threshold=$SeverityThreshold
                
                if ($Monitor) {
                    snyk container monitor "${service}:snyk-test" --file=Dockerfile
                }
            }
            else {
                Write-Host "✗ Failed to build Docker image for $service" -ForegroundColor Red
            }
        }
        catch {
            Write-Host "✗ Container test failed for $service" -ForegroundColor Red
        }
        finally {
            Pop-Location
        }
    }
}

# Function to test Infrastructure as Code
function Test-IaC {
    Write-Host "`n🏗️  Testing Infrastructure as Code..." -ForegroundColor Cyan
    Write-Host "=================================" -ForegroundColor Cyan
    
    Push-Location "$ProjectRoot\Backend"
    
    try {
        Write-Host "Testing docker-compose.yml..." -ForegroundColor Yellow
        snyk iac test docker-compose.yml --severity-threshold=$SeverityThreshold
        
        if ($GenerateReports) {
            snyk iac test docker-compose.yml --json > snyk-iac-report.json
            snyk iac test docker-compose.yml --sarif > snyk-iac-report.sarif
            Write-Host "✓ Reports saved: Backend/snyk-iac-report.*" -ForegroundColor Green
        }
    }
    catch {
        Write-Host "✗ IaC test failed" -ForegroundColor Red
    }
    finally {
        Pop-Location
    }
}

# Main execution
Write-Host "Component: $Component" -ForegroundColor White
Write-Host "Severity Threshold: $SeverityThreshold" -ForegroundColor White
Write-Host "Generate Reports: $GenerateReports" -ForegroundColor White
Write-Host "Monitor: $Monitor" -ForegroundColor White
Write-Host ""

# Check prerequisites
if (-not (Test-SnykInstalled)) {
    exit 1
}

if (-not (Test-SnykAuth)) {
    Write-Host "`nPlease authenticate with Snyk first:" -ForegroundColor Yellow
    Write-Host "  snyk auth" -ForegroundColor White
    exit 1
}

# Run tests based on component selection
switch ($Component) {
    "all" {
        Test-Frontend
        Test-Backend
        Test-Containers
        Test-IaC
    }
    "frontend" {
        Test-Frontend
    }
    "backend" {
        Test-Backend
    }
    "containers" {
        Test-Containers
    }
    "iac" {
        Test-IaC
    }
}

Write-Host "`n=================================" -ForegroundColor Cyan
Write-Host "  Snyk Testing Complete!        " -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "View results at: https://app.snyk.io/" -ForegroundColor Green
Write-Host ""
