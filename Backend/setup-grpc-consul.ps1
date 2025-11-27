# Complete gRPC + Consul Setup Script

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "gRPC + Consul Migration Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check Prerequisites
Write-Host "[1/6] Checking prerequisites..." -ForegroundColor Yellow

# Check if protoc is installed
$protocVersion = protoc --version 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Protocol Buffer compiler (protoc) not found!" -ForegroundColor Red
    Write-Host "Install it from: https://github.com/protocolbuffers/protobuf/releases" -ForegroundColor Yellow
    Write-Host "Or use: choco install protoc" -ForegroundColor Yellow
    exit 1
}
Write-Host "✓ protoc found: $protocVersion" -ForegroundColor Green

# Check if Go is installed
$goVersion = go version 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Go not found!" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Go found: $goVersion" -ForegroundColor Green

# Step 2: Install Go plugins
Write-Host ""
Write-Host "[2/6] Installing Go gRPC plugins..." -ForegroundColor Yellow
go install google.golang.org/protobuf/cmd/protoc-gen-go@latest
go install google.golang.org/grpc/cmd/protoc-gen-go-grpc@latest
Write-Host "✓ Plugins installed" -ForegroundColor Green

# Step 3: Generate Protocol Buffer code
Write-Host ""
Write-Host "[3/6] Generating Protocol Buffer code..." -ForegroundColor Yellow

# Generate auth service proto
Write-Host "  Generating auth.proto..." -ForegroundColor Gray
protoc --go_out=. --go_opt=paths=source_relative `
    --go-grpc_out=. --go-grpc_opt=paths=source_relative `
    proto/auth.proto

# Generate facility service proto  
Write-Host "  Generating facility.proto..." -ForegroundColor Gray
protoc --go_out=. --go_opt=paths=source_relative `
    --go-grpc_out=. --go-grpc_opt=paths=source_relative `
    proto/facility.proto

# Generate booking service proto
Write-Host "  Generating booking.proto..." -ForegroundColor Gray
protoc --go_out=. --go_opt=paths=source_relative `
    --go-grpc_out=. --go-grpc_opt=paths=source_relative `
    proto/booking.proto

Write-Host "✓ Proto files generated" -ForegroundColor Green

# Step 4: Update Go dependencies
Write-Host ""
Write-Host "[4/6] Updating Go module dependencies..." -ForegroundColor Yellow

Write-Host "  Updating shared module..." -ForegroundColor Gray
Set-Location shared
go mod tidy
Set-Location ..

Write-Host "  Updating auth-service..." -ForegroundColor Gray
Set-Location auth-service
go mod tidy
Set-Location ..

Write-Host "  Updating facility-service..." -ForegroundColor Gray
Set-Location facility-service
go mod tidy
Set-Location ..

Write-Host "  Updating booking-service..." -ForegroundColor Gray
Set-Location booking-service
go mod tidy
Set-Location ..

Write-Host "  Updating api-gateway..." -ForegroundColor Gray
Set-Location api-gateway
go mod tidy
Set-Location ..

Write-Host "✓ Dependencies updated" -ForegroundColor Green

# Step 5: Build Docker images
Write-Host ""
Write-Host "[5/6] Building Docker images..." -ForegroundColor Yellow
docker-compose build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Docker build failed!" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Docker images built" -ForegroundColor Green

# Step 6: Start services
Write-Host ""
Write-Host "[6/6] Starting services..." -ForegroundColor Yellow
docker-compose up -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to start services!" -ForegroundColor Red
    exit 1
}

Write-Host "✓ Services started" -ForegroundColor Green

# Wait for services to be healthy
Write-Host ""
Write-Host "Waiting for services to be healthy..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Check service status
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Service Status" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
docker-compose ps

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Services:" -ForegroundColor White
Write-Host "  • Consul UI:        http://localhost:8500" -ForegroundColor Gray
Write-Host "  • API Gateway:      http://localhost:8000" -ForegroundColor Gray
Write-Host "  • Auth Service:     http://localhost:8081 (REST) / :9081 (gRPC)" -ForegroundColor Gray
Write-Host "  • Facility Service: http://localhost:8082 (REST) / :9082 (gRPC)" -ForegroundColor Gray
Write-Host "  • Booking Service:  http://localhost:8083 (REST) / :9083 (gRPC)" -ForegroundColor Gray
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor White
Write-Host "  1. Check Consul UI for service registration" -ForegroundColor Gray
Write-Host "  2. View logs: docker-compose logs -f" -ForegroundColor Gray
Write-Host "  3. Test endpoints using the API Gateway" -ForegroundColor Gray
Write-Host ""
Write-Host "Read GRPC_CONSUL_MIGRATION.md for detailed documentation" -ForegroundColor Yellow
