#!/bin/bash

# Ground Booking Backend - Development Setup Script

echo "🚀 Ground Booking Backend Setup"
echo "================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker is not installed. Please install Docker first.${NC}"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose is not installed. Please install Docker Compose first.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Docker is installed${NC}"

# Check if Go is installed (optional, for local development)
if command -v go &> /dev/null; then
    GO_VERSION=$(go version)
    echo -e "${GREEN}✅ Go is installed: ${GO_VERSION}${NC}"
else
    echo -e "${YELLOW}⚠️  Go is not installed (required for local development only)${NC}"
fi

# Create .env files if they don't exist
echo ""
echo "📝 Setting up environment files..."

for service in auth-service facility-service booking-service api-gateway; do
    if [ ! -f "$service/.env" ]; then
        cp "$service/.env.example" "$service/.env" 2>/dev/null || true
        echo -e "${GREEN}✅ Created $service/.env${NC}"
    else
        echo -e "${YELLOW}⚠️  $service/.env already exists${NC}"
    fi
done

# Start services
echo ""
echo "🐳 Starting Docker services..."
docker-compose up -d

# Wait for services to be ready
echo ""
echo "⏳ Waiting for services to start (30 seconds)..."
sleep 30

# Health checks
echo ""
echo "🏥 Checking service health..."

services=(
    "http://localhost:8080|API Gateway"
    "http://localhost:8081|Auth Service"
    "http://localhost:8082|Facility Service"
    "http://localhost:8083|Booking Service"
)

all_healthy=true

for service in "${services[@]}"; do
    IFS='|' read -r url name <<< "$service"
    response=$(curl -s -o /dev/null -w "%{http_code}" "$url/health")
    if [ "$response" == "200" ]; then
        echo -e "${GREEN}✅ $name is healthy${NC}"
    else
        echo -e "${RED}❌ $name is not responding${NC}"
        all_healthy=false
    fi
done

echo ""
if [ "$all_healthy" = true ]; then
    echo -e "${GREEN}🎉 All services are up and running!${NC}"
    echo ""
    echo "📋 Service URLs:"
    echo "   - API Gateway: http://localhost:8080"
    echo "   - Auth Service: http://localhost:8081"
    echo "   - Facility Service: http://localhost:8082"
    echo "   - Booking Service: http://localhost:8083"
    echo ""
    echo "📚 Next steps:"
    echo "   1. Read Backend/README.md for documentation"
    echo "   2. Check Backend/QUICKSTART.md for testing"
    echo "   3. Review Backend/API_REFERENCE.md for endpoints"
    echo ""
    echo "🧪 Quick test:"
    echo "   curl http://localhost:8080/api/v1/facilities"
    echo ""
    echo "🛑 To stop services:"
    echo "   docker-compose down"
else
    echo -e "${RED}❌ Some services failed to start. Check logs with:${NC}"
    echo "   docker-compose logs"
fi
