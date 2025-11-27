# Integration Testing Plan - One Stop Book

## 📋 Overview

This document outlines the comprehensive integration testing strategy for the One Stop Book application, which consists of a microservices backend (Go) and a React frontend.

---

## 🏗️ System Architecture

### Backend Architecture
- **API Gateway** (Port 8000 → 8080)
- **Auth Service** (Port 8081) - REST & gRPC (9081)
- **Facility Service** (Port 8082) - REST & gRPC (9082)
- **Booking Service** (Port 8083) - REST & gRPC (9083)
- **PostgreSQL Database** (Port 5433)
- **Consul** (Service Discovery - Port 8500)

### Frontend Architecture
- **React Application** (Port 3000)
- **API Base URL**: `http://localhost:8000/api/v1`

---

## 🎯 Integration Testing Scope

### 1. Backend Integration Tests (Go)
Test inter-service communication and database integration

### 2. API Integration Tests (Go)
Test REST API endpoints end-to-end

### 3. Frontend-Backend Integration Tests (TypeScript/Jest)
Test React components with actual API calls

### 4. End-to-End Tests (Optional - Cypress/Playwright)
Test complete user flows

---

## 📦 Testing Categories

### Category 1: Backend Service Integration Tests

#### Test: Auth Service Database Integration
**Location**: `Backend/auth-service/integration_test/`
- User registration flow
- User login and JWT generation
- Profile retrieval and updates
- Admin user management
- Database persistence verification

#### Test: Facility Service Database Integration
**Location**: `Backend/facility-service/integration_test/`
- Facility CRUD operations
- Time slot management
- Facility filtering and search
- Database persistence verification

#### Test: Booking Service Database Integration
**Location**: `Backend/booking-service/integration_test/`
- Booking creation with conflict detection
- Booking status updates
- User booking history
- Available slots calculation
- Database persistence verification

#### Test: Inter-Service Communication (gRPC)
**Location**: `Backend/shared/integration_test/`
- Booking Service → Auth Service (user verification)
- Booking Service → Facility Service (facility validation)
- Service discovery via Consul
- gRPC health checks

---

### Category 2: API Gateway Integration Tests

#### Test: Auth API Endpoints
**Location**: `Backend/api-gateway/integration_test/`
- POST `/auth/register`
- POST `/auth/login`
- GET `/auth/profile` (with JWT)
- PUT `/auth/profile` (with JWT)
- GET `/users` (admin only)

#### Test: Facility API Endpoints
- GET `/facilities`
- GET `/facilities?type=Basketball%20Court`
- GET `/facilities/:id`
- POST `/facilities` (admin only)
- PUT `/facilities/:id` (admin only)
- DELETE `/facilities/:id` (admin only)

#### Test: Booking API Endpoints
- POST `/bookings` (authenticated user)
- GET `/bookings` (with filters)
- GET `/bookings/:id`
- GET `/bookings/history`
- GET `/bookings/available-slots?facility_id=1&date=2025-12-01`
- PUT `/bookings/:id` (owner only)
- DELETE `/bookings/:id` (owner/admin)
- PATCH `/bookings/:id/status` (admin only)

#### Test: Calendar API Endpoints
- GET `/bookings/calendar`
- GET `/bookings/available-slots-detailed`
- GET `/bookings/statistics`

---

### Category 3: Frontend-Backend Integration Tests

#### Test: Authentication Flow
**Location**: `Frontend/src/__tests__/integration/`
- Register new user → verify response
- Login → verify JWT token storage
- Access protected routes → verify authorization
- Logout → verify token cleanup

#### Test: Facility Management Flow
- Fetch all facilities → verify data display
- Filter facilities by type → verify filtered results
- View facility details → verify data accuracy
- Admin creates facility → verify in database
- Admin updates facility → verify changes persist
- Admin deletes facility → verify removal

#### Test: Booking Flow
- User browses facilities → selects facility
- Check available slots → verify slot availability
- Create booking → verify booking creation
- View booking history → verify user bookings
- Update booking → verify changes
- Cancel booking → verify status change
- Admin approves booking → verify status update

#### Test: Calendar Integration
- View calendar → verify booking display
- Check monthly statistics → verify data accuracy
- View detailed availability → verify slot calculations

---

## 🧪 Test Implementation Strategy

### Phase 1: Backend Service Tests (Go)

#### File Structure:
```
Backend/
├── auth-service/
│   └── integration_test/
│       ├── auth_integration_test.go
│       └── database_integration_test.go
├── facility-service/
│   └── integration_test/
│       ├── facility_integration_test.go
│       └── database_integration_test.go
├── booking-service/
│   └── integration_test/
│       ├── booking_integration_test.go
│       ├── calendar_integration_test.go
│       └── inter_service_test.go
├── api-gateway/
│   └── integration_test/
│       └── gateway_integration_test.go
└── shared/
    └── integration_test/
        └── grpc_integration_test.go
```

#### Test Setup:
1. Use Docker Compose test environment
2. Spin up test database
3. Run migrations
4. Seed test data
5. Execute tests
6. Teardown

#### Go Testing Framework:
- Standard library `testing`
- `testify/assert` for assertions
- `testify/suite` for test suites
- Docker SDK for container management

### Phase 2: API Integration Tests (Go)

#### Tools:
- `net/http/httptest` for HTTP testing
- Real database instances
- JWT token generation for auth tests

#### Test Pattern:
```go
func TestEndToEndBookingFlow(t *testing.T) {
    // 1. Register user
    // 2. Login
    // 3. Get facilities
    // 4. Check available slots
    // 5. Create booking
    // 6. Verify booking in database
    // 7. Get booking history
    // 8. Update booking
    // 9. Cancel booking
}
```

### Phase 3: Frontend Integration Tests (TypeScript)

#### File Structure:
```
Frontend/
├── src/
│   └── __tests__/
│       ├── integration/
│       │   ├── auth.integration.test.tsx
│       │   ├── facility.integration.test.tsx
│       │   ├── booking.integration.test.tsx
│       │   └── calendar.integration.test.tsx
│       └── setup/
│           ├── testServer.ts (MSW)
│           └── testUtils.tsx
```

#### Tools:
- Jest for test runner
- React Testing Library for component testing
- Mock Service Worker (MSW) for API mocking
- Alternative: Use actual backend (Docker Compose)

#### Test Pattern:
```typescript
describe('Booking Integration Flow', () => {
  beforeAll(async () => {
    // Start backend services or MSW
  });

  it('should complete full booking flow', async () => {
    // 1. Render login page
    // 2. Login as user
    // 3. Navigate to booking page
    // 4. Select facility
    // 5. Choose time slot
    // 6. Create booking
    // 7. Verify success message
    // 8. Check booking in history
  });
});
```

---

## 🔧 Test Environment Configuration

### Docker Test Environment

Create `docker-compose.test.yml`:
```yaml
version: '3.8'

services:
  postgres-test:
    image: postgres:15
    environment:
      POSTGRES_USER: test_user
      POSTGRES_PASSWORD: test_pass
      POSTGRES_DB: ground_booking_test
    ports:
      - "5434:5432"

  consul-test:
    image: hashicorp/consul:1.17
    command: agent -dev -client=0.0.0.0
    ports:
      - "8501:8500"

  # Test versions of services...
```

### Environment Variables for Tests

```bash
# Backend Test Environment
TEST_DB_HOST=localhost
TEST_DB_PORT=5434
TEST_DB_USER=test_user
TEST_DB_PASSWORD=test_pass
TEST_DB_NAME=ground_booking_test
TEST_JWT_SECRET=test-secret-key

# Frontend Test Environment
REACT_APP_API_BASE_URL=http://localhost:8000/api/v1
CI=true
```

---

## 📊 Test Coverage Goals

### Backend Coverage Targets:
- **Service Handlers**: 80% coverage
- **Database Operations**: 90% coverage
- **Integration Tests**: 70% coverage

### Frontend Coverage Targets:
- **Components**: 70% coverage
- **Services**: 85% coverage
- **Integration Tests**: 60% coverage

---

## 🚀 Test Execution Plan

### Step 1: Setup Test Infrastructure
```bash
# Start test database
docker-compose -f docker-compose.test.yml up -d postgres-test

# Run migrations
cd Backend
./setup.sh test
```

### Step 2: Run Backend Integration Tests
```bash
# Auth Service
cd auth-service
go test -v ./integration_test/...

# Facility Service
cd ../facility-service
go test -v ./integration_test/...

# Booking Service
cd ../booking-service
go test -v ./integration_test/...

# API Gateway
cd ../api-gateway
go test -v ./integration_test/...
```

### Step 3: Run Frontend Integration Tests
```bash
cd Frontend
npm test -- --testPathPattern=integration --coverage
```

### Step 4: Generate Test Reports
```bash
# Backend
go test -coverprofile=coverage.out ./...
go tool cover -html=coverage.out -o coverage.html

# Frontend
npm test -- --coverage --coverageReporters=html
```

---

## 🧩 Integration Test Scenarios

### Scenario 1: User Registration and First Booking
1. User registers account
2. User logs in
3. User browses facilities
4. User checks available slots for a date
5. User creates first booking
6. System sends confirmation email
7. Admin receives notification
8. User views booking in history

**Services Involved**: Auth, Facility, Booking, Email

### Scenario 2: Admin Facility Management
1. Admin logs in
2. Admin creates new facility
3. Admin updates facility details
4. User searches for new facility
5. User creates booking for new facility
6. Admin views all bookings
7. Admin approves booking
8. Admin deletes old facility

**Services Involved**: Auth, Facility, Booking

### Scenario 3: Booking Conflict Handling
1. User A logs in
2. User A creates booking for slot X
3. User B logs in
4. User B attempts same slot X
5. System rejects duplicate booking
6. User B gets available slots
7. User B selects different slot Y
8. Booking succeeds

**Services Involved**: Booking, Facility

### Scenario 4: Calendar and Statistics
1. Admin logs in
2. Admin views calendar for month
3. System displays all bookings
4. Admin checks statistics
5. System calculates utilization rates
6. Admin exports report
7. System generates PDF/CSV

**Services Involved**: Booking, Facility

---

## 🛠️ Tools and Libraries

### Backend Testing Stack:
```go
// Testing
"testing"
"github.com/stretchr/testify/assert"
"github.com/stretchr/testify/suite"
"github.com/stretchr/testify/mock"

// HTTP Testing
"net/http/httptest"

// Database
"github.com/DATA-DOG/go-sqlmock"
"gorm.io/gorm"

// Docker
"github.com/testcontainers/testcontainers-go"
```

### Frontend Testing Stack:
```json
{
  "@testing-library/react": "^16.3.0",
  "@testing-library/jest-dom": "^6.8.0",
  "@testing-library/user-event": "^13.5.0",
  "msw": "^2.0.0",
  "axios-mock-adapter": "^1.22.0"
}
```

---

## 📝 Test Data Management

### Test Users:
```json
{
  "admin": {
    "email": "admin@test.com",
    "password": "Admin123!",
    "role": "admin"
  },
  "student": {
    "email": "student@test.com",
    "password": "Student123!",
    "role": "student"
  },
  "staff": {
    "email": "staff@test.com",
    "password": "Staff123!",
    "role": "staff"
  }
}
```

### Test Facilities:
```json
[
  {
    "id": 1,
    "name": "Test Basketball Court",
    "type": "Basketball Court",
    "capacity": 20,
    "price_per_hour": 50.00
  },
  {
    "id": 2,
    "name": "Test Football Field",
    "type": "Football Field",
    "capacity": 30,
    "price_per_hour": 75.00
  }
]
```

### Test Bookings:
- Past bookings (Completed)
- Current bookings (Confirmed)
- Future bookings (Pending)
- Cancelled bookings

---

## 🔍 Continuous Integration

### GitHub Actions Workflow:
```yaml
name: Integration Tests

on: [push, pull_request]

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-go@v4
        with:
          go-version: '1.21'
      
      - name: Run Integration Tests
        run: |
          cd Backend
          go test -v ./... -tags=integration

  frontend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install Dependencies
        run: |
          cd Frontend
          npm ci
      
      - name: Run Integration Tests
        run: |
          cd Frontend
          npm test -- --testPathPattern=integration
```

---

## 🎯 Success Criteria

### Test Passing Criteria:
- ✅ All backend service tests pass
- ✅ All API integration tests pass
- ✅ All frontend integration tests pass
- ✅ Code coverage meets targets
- ✅ No memory leaks detected
- ✅ Response times within SLA

### Performance Benchmarks:
- API response time: < 200ms (p95)
- Database query time: < 50ms (p95)
- Frontend page load: < 2s
- End-to-end booking flow: < 5s

---

## 🚦 Implementation Timeline

### Week 1: Backend Integration Tests
- Day 1-2: Auth service tests
- Day 3-4: Facility service tests
- Day 5: Booking service tests

### Week 2: API & Frontend Tests
- Day 1-2: API Gateway tests
- Day 3-4: Frontend integration tests
- Day 5: End-to-end tests

### Week 3: CI/CD & Documentation
- Day 1-2: CI/CD pipeline setup
- Day 3: Test documentation
- Day 4-5: Test optimization and refactoring

---

## 📚 Test Documentation

Each test file should include:
1. **Test Description**: What is being tested
2. **Prerequisites**: Setup requirements
3. **Test Steps**: Detailed test procedure
4. **Expected Results**: What should happen
5. **Cleanup**: Teardown procedures

### Example Test Documentation:
```go
/*
Test: TestUserRegistrationAndBooking
Description: Tests complete user flow from registration to booking
Prerequisites: 
  - Test database running
  - Facility data seeded
Services: Auth, Facility, Booking
Expected Result: User successfully creates account and books facility
Cleanup: Delete test user and bookings
*/
```

---

## 🐛 Debugging Failed Tests

### Common Issues:
1. **Database Connection**: Check port mapping
2. **JWT Token**: Verify secret key consistency
3. **Service Discovery**: Ensure Consul is running
4. **Race Conditions**: Use proper synchronization
5. **Test Data Conflicts**: Ensure proper cleanup

### Debug Commands:
```bash
# Check running containers
docker ps

# View service logs
docker-compose logs -f [service-name]

# Test database connection
psql -h localhost -p 5434 -U test_user -d ground_booking_test

# Check API health
curl http://localhost:8000/health
```

---

## 📈 Monitoring and Reporting

### Test Metrics to Track:
- Test execution time
- Pass/fail rates
- Code coverage trends
- Flaky test identification
- Performance regressions

### Reporting Tools:
- Go test coverage reports
- Jest HTML reports
- Allure test reports (optional)
- Grafana dashboards (optional)

---

## 🔄 Maintenance

### Regular Tasks:
- Update test data quarterly
- Review and refactor flaky tests
- Update dependencies
- Performance benchmark comparison
- Documentation updates

### Test Review Cycle:
- Monthly: Review failing tests
- Quarterly: Full test suite audit
- Annually: Architecture review

---

## 📞 Support and Resources

### Documentation:
- API Reference: `Backend/API_REFERENCE.md`
- Project Summary: `Backend/PROJECT_SUMMARY.md`
- Setup Guide: `Backend/QUICKSTART.md`

### Testing Resources:
- Go Testing: https://go.dev/doc/tutorial/add-a-test
- React Testing Library: https://testing-library.com/react
- Testify: https://github.com/stretchr/testify

---

## ✅ Checklist

### Before Starting:
- [ ] Backend services running
- [ ] Frontend application running
- [ ] Test database configured
- [ ] Test data seeded
- [ ] Environment variables set

### During Testing:
- [ ] Tests are isolated
- [ ] Tests are idempotent
- [ ] Tests clean up after themselves
- [ ] Tests have clear assertions
- [ ] Tests are well-documented

### After Testing:
- [ ] All tests passing
- [ ] Coverage reports generated
- [ ] Issues documented
- [ ] Test results archived
- [ ] CI/CD updated

---

## 🎓 Conclusion

This integration testing plan provides a comprehensive approach to testing the One Stop Book application. By following this plan, we ensure:

1. **Service Integration**: All microservices work together correctly
2. **API Reliability**: REST APIs function as expected
3. **Frontend Integration**: React app communicates properly with backend
4. **Data Integrity**: Database operations are correct
5. **User Experience**: End-to-end flows work seamlessly

The tests will be implemented incrementally, starting with critical paths and expanding to cover edge cases and error scenarios.

---

**Next Steps**: 
1. Review and approve this plan
2. Set up test infrastructure
3. Implement backend integration tests
4. Implement frontend integration tests
5. Set up CI/CD pipeline
6. Document results and optimize

**Estimated Effort**: 2-3 weeks for full implementation
**Priority**: High - Essential for production readiness
