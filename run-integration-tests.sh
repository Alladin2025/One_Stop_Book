#!/bin/bash

# Integration Test Execution Script
# This script runs all integration tests for the One Stop Book application

echo "========================================="
echo "One Stop Book - Integration Test Suite"
echo "========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test results tracking
TESTS_PASSED=0
TESTS_FAILED=0

# Function to print section headers
print_section() {
    echo ""
    echo "========================================="
    echo "$1"
    echo "========================================="
    echo ""
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
print_section "Checking Prerequisites"

if ! command_exists go; then
    echo -e "${RED}Error: Go is not installed${NC}"
    exit 1
fi

if ! command_exists npm; then
    echo -e "${RED}Error: Node.js/npm is not installed${NC}"
    exit 1
fi

if ! command_exists docker; then
    echo -e "${RED}Error: Docker is not installed${NC}"
    exit 1
fi

echo -e "${GREEN}✓ All prerequisites met${NC}"

# Start test infrastructure
print_section "Starting Test Infrastructure"

echo "Checking if services are running..."
if ! docker ps | grep -q "ground_booking_postgres"; then
    echo "Starting backend services..."
    cd Backend
    docker compose up -d
    echo "Waiting for services to be ready..."
    sleep 30
    cd ..
fi

echo -e "${GREEN}✓ Test infrastructure ready${NC}"

# Run Backend Integration Tests
print_section "Backend Integration Tests"

echo "Running Auth Service Tests..."
cd Backend/auth-service
if go test -v ./integration_test/... -timeout 30s; then
    echo -e "${GREEN}✓ Auth Service tests passed${NC}"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ Auth Service tests failed${NC}"
    ((TESTS_FAILED++))
fi

cd ../..

echo ""
echo "Running Facility Service Tests..."
cd Backend/facility-service
if go test -v ./integration_test/... -timeout 30s; then
    echo -e "${GREEN}✓ Facility Service tests passed${NC}"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ Facility Service tests failed${NC}"
    ((TESTS_FAILED++))
fi

cd ../..

echo ""
echo "Running Booking Service Tests..."
cd Backend/booking-service
if go test -v ./integration_test/... -timeout 30s; then
    echo -e "${GREEN}✓ Booking Service tests passed${NC}"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ Booking Service tests failed${NC}"
    ((TESTS_FAILED++))
fi

cd ../..

# Generate backend coverage report
print_section "Generating Backend Coverage Report"

cd Backend
echo "Collecting coverage data..."

# Auth service coverage
cd auth-service
go test ./integration_test/... -coverprofile=coverage.out -covermode=atomic
go tool cover -html=coverage.out -o coverage.html
echo "Auth service coverage report: auth-service/coverage.html"
cd ..

# Facility service coverage
cd facility-service
go test ./integration_test/... -coverprofile=coverage.out -covermode=atomic
go tool cover -html=coverage.out -o coverage.html
echo "Facility service coverage report: facility-service/coverage.html"
cd ..

# Booking service coverage
cd booking-service
go test ./integration_test/... -coverprofile=coverage.out -covermode=atomic
go tool cover -html=coverage.out -o coverage.html
echo "Booking service coverage report: booking-service/coverage.html"
cd ..

cd ..

# Run Frontend Integration Tests
print_section "Frontend Integration Tests"

cd Frontend

echo "Installing dependencies if needed..."
if [ ! -d "node_modules" ]; then
    npm install
fi

echo ""
echo "Running React Integration Tests..."
if npm test -- --testPathPattern=integration --coverage --watchAll=false; then
    echo -e "${GREEN}✓ Frontend integration tests passed${NC}"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ Frontend integration tests failed${NC}"
    ((TESTS_FAILED++))
fi

echo ""
echo "Generating frontend coverage report..."
npm test -- --testPathPattern=integration --coverage --watchAll=false --coverageReporters=html --coverageReporters=text --silent
echo "Frontend coverage report: Frontend/coverage/index.html"

cd ..

# Test Summary
print_section "Test Summary"

TOTAL_TESTS=$((TESTS_PASSED + TESTS_FAILED))
echo "Total Test Suites: $TOTAL_TESTS"
echo -e "${GREEN}Passed: $TESTS_PASSED${NC}"
echo -e "${RED}Failed: $TESTS_FAILED${NC}"

if [ $TESTS_FAILED -eq 0 ]; then
    echo ""
    echo -e "${GREEN}=========================================${NC}"
    echo -e "${GREEN}  All Integration Tests Passed! ✓${NC}"
    echo -e "${GREEN}=========================================${NC}"
    exit 0
else
    echo ""
    echo -e "${RED}=========================================${NC}"
    echo -e "${RED}  Some Tests Failed ✗${NC}"
    echo -e "${RED}=========================================${NC}"
    exit 1
fi
