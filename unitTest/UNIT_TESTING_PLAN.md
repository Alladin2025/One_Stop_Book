# Unit Testing Plan for One Stop Book Platform
## Test Coverage Goal: >80%

**Date:** November 28, 2025  
**Project:** One Stop Book - College Ground Booking System  
**Current Coverage:** ~0% (Minimal tests exist)

---

## Table of Contents
1. [Frontend Testing Strategy](#frontend-testing-strategy)
2. [Backend Testing Strategy](#backend-testing-strategy)
3. [Testing Tools & Setup](#testing-tools--setup)
4. [Priority Matrix](#priority-matrix)
5. [Implementation Timeline](#implementation-timeline)

---

## Frontend Testing Strategy

### Current Status
- **Test Framework:** Jest + React Testing Library
- **Current Coverage:** ~0%
- **Existing Tests:** 1 basic App.test.tsx (outdated)

### Components to Test (Priority Order)

#### 1. **Services Layer** (HIGHEST PRIORITY - 30% coverage impact)

##### `src/services/authService.ts`
- **Functions to Test:**
  - `register()` - 5 test cases
    - ✓ Successful registration
    - ✓ Failed registration (400 error)
    - ✓ Network error handling
    - ✓ Duplicate email (409 conflict)
    - ✓ Invalid email format
  
  - `login()` - 6 test cases
    - ✓ Successful login with token storage
    - ✓ Failed login (invalid credentials)
    - ✓ Network error handling
    - ✓ Check localStorage updates
    - ✓ Admin login flow
    - ✓ Inactive account handling
  
  - `getProfile()` - 3 test cases
    - ✓ Successful profile fetch
    - ✓ Unauthorized (no token)
    - ✓ Network error
  
  - `updateProfile()` - 4 test cases
    - ✓ Successful update
    - ✓ Partial field update
    - ✓ Validation errors
    - ✓ Network error
  
  - `logout()` - 2 test cases
    - ✓ Clear all localStorage items
    - ✓ Verify tokens removed
  
  - `isAuthenticated()` - 2 test cases
    - ✓ Returns true when token exists
    - ✓ Returns false when no token

**Estimated Coverage:** 90%

##### `src/services/bookingService.ts`
- **Functions to Test:**
  - `getAllBookings()` - 4 test cases
    - ✓ Fetch all bookings
    - ✓ Filter by status
    - ✓ Filter by facility_id
    - ✓ Combined filters
  
  - `getBooking(id)` - 3 test cases
    - ✓ Successful fetch by ID
    - ✓ Not found (404)
    - ✓ Network error
  
  - `createBooking()` - 5 test cases
    - ✓ Successful booking creation
    - ✓ Validation errors
    - ✓ Conflict (slot taken)
    - ✓ Unauthorized
    - ✓ Network error
  
  - `updateBooking()` - 4 test cases
    - ✓ Successful update
    - ✓ Update pending booking
    - ✓ Cannot update confirmed booking
    - ✓ Network error
  
  - `cancelBooking()` - 4 test cases
    - ✓ Successful cancellation
    - ✓ Already cancelled
    - ✓ Cannot cancel completed
    - ✓ Network error
  
  - `getAvailableSlots()` - 3 test cases
    - ✓ Returns available slots
    - ✓ All slots booked
    - ✓ Network error
  
  - `updateBookingStatus()` - 4 test cases
    - ✓ Confirm booking
    - ✓ Complete booking
    - ✓ Cancel booking
    - ✓ Invalid status

**Estimated Coverage:** 85%

##### `src/services/facilityService.ts`
- **Functions to Test:**
  - `getAllFacilities()` - 4 test cases
  - `getFacility(id)` - 3 test cases
  - `createFacility()` - 4 test cases
  - `updateFacility()` - 4 test cases
  - `deleteFacility()` - 3 test cases
  - `getTimeSlots()` - 3 test cases

**Estimated Coverage:** 85%

##### `src/services/adminService.ts`
- **Functions to Test:**
  - `getAllUsers()` - 3 test cases
  - `deleteUser()` - 3 test cases
  - `getAllBookingsAdmin()` - 3 test cases
  - `updateBookingStatus()` - 4 test cases

**Estimated Coverage:** 85%

##### `src/services/calendarService.ts`
- **Functions to Test:**
  - `getCalendarBookings()` - 4 test cases
  - `getBookingStatistics()` - 3 test cases

**Estimated Coverage:** 85%

---

#### 2. **Utility Functions** (MEDIUM PRIORITY - 15% coverage impact)

##### `src/utils/calendarHelpers.ts`
- **Functions to Test:** (21 pure functions - easy to test)
  - `getSlotStatusColor()` - 5 test cases (all statuses)
  - `getSlotStatusColorRGBA()` - 5 test cases
  - `formatDateYMD()` - 3 test cases
  - `formatDateDisplay()` - 3 test cases
  - `formatTime12h()` - 4 test cases (AM/PM, edge cases)
  - `formatTimeSlotDisplay()` - 3 test cases
  - `parseTimeSlot()` - 3 test cases
  - `isSlotInPast()` - 4 test cases (past, future, today)
  - `getDateRangeForView()` - 3 test cases (day, week, month)
  - `getNextDate()` - 3 test cases
  - `getPrevDate()` - 3 test cases
  - `isValidDateFormat()` - 4 test cases
  - `getBookingCountByDate()` - 3 test cases
  - `filterBookingsByDate()` - 3 test cases
  - `isToday()` - 3 test cases
  - `isPastDate()` - 3 test cases
  - `getDayName()` - 2 test cases
  - `getShortDayName()` - 2 test cases
  - `generateTimeSlots()` - 4 test cases

**Estimated Coverage:** 95% (pure functions)

##### `src/config/api.ts`
- **Functions to Test:**
  - `getAuthToken()` - 2 test cases
  - `setAuthToken()` - 2 test cases
  - `removeAuthToken()` - 2 test cases
  - `setUserData()` - 2 test cases
  - `getUserRole()` - 2 test cases
  - `isAdmin()` - 2 test cases
  - `isAuthenticated()` - 2 test cases
  - `getAuthHeaders()` - 3 test cases

**Estimated Coverage:** 90%

---

#### 3. **React Components** (MEDIUM PRIORITY - 25% coverage impact)

##### `src/components/common/ProtectedRoute.tsx`
- **Test Cases:** 8 test cases
  - ✓ Redirects when not authenticated
  - ✓ Renders children when authenticated
  - ✓ Role-based access (admin/user)
  - ✓ Incorrect role redirect
  - ✓ Loading state
  - ✓ Profile fetch success
  - ✓ Profile fetch failure
  - ✓ Token validation

**Estimated Coverage:** 80%

##### `src/components/admin/Toast.tsx` & `ToastContainer.tsx`
- **Test Cases:** 10 test cases
  - ✓ Render success toast
  - ✓ Render error toast
  - ✓ Render warning toast
  - ✓ Render info toast
  - ✓ Auto-dismiss after duration
  - ✓ Manual close
  - ✓ Multiple toasts
  - ✓ Toast queue management
  - ✓ Icon rendering
  - ✓ Context provider

**Estimated Coverage:** 85%

##### `src/components/admin/ConfirmDialog.tsx`
- **Test Cases:** 6 test cases
  - ✓ Render with message
  - ✓ Confirm action
  - ✓ Cancel action
  - ✓ Custom titles
  - ✓ Loading state
  - ✓ Danger variant

**Estimated Coverage:** 85%

##### `src/components/admin/LoadingSpinner.tsx`
- **Test Cases:** 4 test cases
  - ✓ Render spinner
  - ✓ Custom size
  - ✓ Overlay mode
  - ✓ Fullscreen mode

**Estimated Coverage:** 90%

##### `src/components/booking/CalendarLegend.tsx`
- **Test Cases:** 3 test cases
  - ✓ Render all legend items
  - ✓ Color coding correct
  - ✓ Label text correct

**Estimated Coverage:** 90%

##### `src/components/common/FeatherIcon.tsx`
- **Test Cases:** 4 test cases
  - ✓ Render icon
  - ✓ Custom size
  - ✓ Handle missing icon
  - ✓ Click handler

**Estimated Coverage:** 85%

##### `src/components/common/Footer.tsx`
- **Test Cases:** 3 test cases
  - ✓ Render footer content
  - ✓ Links present
  - ✓ Copyright text

**Estimated Coverage:** 80%

##### `src/components/common/Header.tsx`
- **Test Cases:** 12 test cases
  - ✓ Render for guest user
  - ✓ Render for logged-in user
  - ✓ Render for admin
  - ✓ Logo click navigation
  - ✓ Login/Register buttons
  - ✓ User menu dropdown
  - ✓ Logout functionality
  - ✓ Mobile menu toggle
  - ✓ Navigation links
  - ✓ Profile link
  - ✓ Dashboard links (role-based)
  - ✓ Active link highlighting

**Estimated Coverage:** 75%

##### Complex Components (Lower Priority)
- `src/components/admin/AdminLayout.tsx` - 10 test cases
- `src/components/user/UserLayout.tsx` - 10 test cases
- `src/components/booking/TimeSlotPicker.tsx` - 15 test cases
- `src/components/booking/CalendarBookingView.tsx` - 15 test cases
- `src/components/booking/CalendarIntegration.tsx` - 20 test cases
- `src/components/booking/BookingDetailModal.tsx` - 12 test cases

**Estimated Coverage:** 60-70% (complex UI logic)

---

#### 4. **Page Components** (LOWER PRIORITY - 20% coverage impact)

- `src/pages/HomePage.tsx` - 6 test cases
- `src/pages/LoginPage.tsx` - 10 test cases
- `src/pages/RegisterPage.tsx` - 10 test cases
- `src/pages/BookingPage.tsx` - 20 test cases
- `src/pages/HistoryPage.tsx` - 8 test cases
- `src/pages/ProfilePage.tsx` - 12 test cases
- `src/pages/UserDashboard.tsx` - 10 test cases
- Admin pages - 40 test cases total

**Estimated Coverage:** 50-60% (integration-style tests)

---

## Backend Testing Strategy (Go)

### Current Status
- **Test Framework:** Go testing + testify
- **Current Coverage:** 0%
- **Dependencies:** httptest, mock, testify/assert

### Required Setup
```go
// go.mod additions needed
require (
    github.com/stretchr/testify v1.11.1
    github.com/DATA-DOG/go-sqlmock v1.5.0
    github.com/gin-gonic/gin v1.9.1
)
```

---

### 1. **Auth Service Tests** (HIGHEST PRIORITY)

#### `auth-service/handlers/auth_test.go`
```
Test Functions (25 test cases):
├── TestRegister
│   ├── TestRegister_Success
│   ├── TestRegister_ValidationError_InvalidEmail
│   ├── TestRegister_ValidationError_ShortPassword
│   ├── TestRegister_UserAlreadyExists
│   └── TestRegister_DatabaseError
│
├── TestLogin
│   ├── TestLogin_Success
│   ├── TestLogin_InvalidCredentials
│   ├── TestLogin_InactiveAccount
│   ├── TestLogin_MissingFields
│   └── TestLogin_TokenGeneration
│
├── TestAdminLogin
│   ├── TestAdminLogin_Success
│   ├── TestAdminLogin_NonAdminUser
│   ├── TestAdminLogin_InvalidCredentials
│   └── TestAdminLogin_InactiveAdmin
│
├── TestGetProfile
│   ├── TestGetProfile_Success
│   ├── TestGetProfile_Unauthorized
│   └── TestGetProfile_UserNotFound
│
├── TestUpdateProfile
│   ├── TestUpdateProfile_Success
│   ├── TestUpdateProfile_PartialUpdate
│   ├── TestUpdateProfile_Unauthorized
│   ├── TestUpdateProfile_UserNotFound
│   └── TestUpdateProfile_DatabaseError
│
└── TestGetAllUsers (Admin)
    ├── TestGetAllUsers_Success
    ├── TestGetAllUsers_EmptyList
    └── TestGetAllUsers_DatabaseError
```

**Estimated Coverage:** 85%

---

### 2. **Booking Service Tests** (HIGH PRIORITY)

#### `booking-service/handlers/booking_test.go`
```
Test Functions (35 test cases):
├── TestCreateBooking
│   ├── TestCreateBooking_Success
│   ├── TestCreateBooking_AdminCannotBook
│   ├── TestCreateBooking_ValidationError
│   ├── TestCreateBooking_FacilityNotFound
│   ├── TestCreateBooking_FacilityUnavailable
│   ├── TestCreateBooking_TimeSlotConflict
│   ├── TestCreateBooking_UserNotFound
│   └── TestCreateBooking_DatabaseError
│
├── TestGetAllBookings
│   ├── TestGetAllBookings_Success_Admin
│   ├── TestGetAllBookings_Success_User (own bookings)
│   ├── TestGetAllBookings_FilterByStatus
│   ├── TestGetAllBookings_FilterByFacility
│   ├── TestGetAllBookings_FilterByDate
│   └── TestGetAllBookings_EmptyResult
│
├── TestGetBooking
│   ├── TestGetBooking_Success_Admin
│   ├── TestGetBooking_Success_Owner
│   ├── TestGetBooking_NotFound
│   └── TestGetBooking_Unauthorized
│
├── TestUpdateBooking
│   ├── TestUpdateBooking_Success
│   ├── TestUpdateBooking_NotOwner
│   ├── TestUpdateBooking_NonPendingBooking
│   └── TestUpdateBooking_NotFound
│
├── TestUpdateBookingStatus (Admin)
│   ├── TestUpdateBookingStatus_Success_Confirmed
│   ├── TestUpdateBookingStatus_Success_Completed
│   ├── TestUpdateBookingStatus_NotFound
│   ├── TestUpdateBookingStatus_InvalidStatus
│   └── TestUpdateBookingStatus_DatabaseError
│
├── TestCancelBooking
│   ├── TestCancelBooking_Success_User
│   ├── TestCancelBooking_Success_Admin
│   ├── TestCancelBooking_AlreadyCancelled
│   ├── TestCancelBooking_CannotCancelCompleted
│   └── TestCancelBooking_NotOwner
│
└── TestGetAvailableSlots
    ├── TestGetAvailableSlots_AllAvailable
    ├── TestGetAvailableSlots_SomeBooked
    ├── TestGetAvailableSlots_AllBooked
    ├── TestGetAvailableSlots_MissingParameters
    └── TestGetAvailableSlots_InvalidDate
```

**Estimated Coverage:** 85%

---

### 3. **Facility Service Tests** (HIGH PRIORITY)

#### `facility-service/handlers/facility_test.go`
```
Test Functions (25 test cases):
├── TestGetAllFacilities
│   ├── TestGetAllFacilities_Success
│   ├── TestGetAllFacilities_FilterByType
│   ├── TestGetAllFacilities_FilterByAvailable
│   ├── TestGetAllFacilities_EmptyResult
│   └── TestGetAllFacilities_DatabaseError
│
├── TestGetFacility
│   ├── TestGetFacility_Success
│   ├── TestGetFacility_NotFound
│   └── TestGetFacility_InvalidID
│
├── TestCreateFacility (Admin only)
│   ├── TestCreateFacility_Success
│   ├── TestCreateFacility_ValidationError
│   ├── TestCreateFacility_MissingFields
│   └── TestCreateFacility_DatabaseError
│
├── TestUpdateFacility (Admin only)
│   ├── TestUpdateFacility_Success
│   ├── TestUpdateFacility_PartialUpdate
│   ├── TestUpdateFacility_NotFound
│   ├── TestUpdateFacility_ValidationError
│   └── TestUpdateFacility_DatabaseError
│
├── TestDeleteFacility (Admin only)
│   ├── TestDeleteFacility_Success
│   ├── TestDeleteFacility_NotFound
│   └── TestDeleteFacility_DatabaseError
│
└── TestGetTimeSlots
    ├── TestGetTimeSlots_Success
    ├── TestGetTimeSlots_NoSlots
    └── TestGetTimeSlots_InvalidFacilityID
```

**Estimated Coverage:** 85%

---

### 4. **Shared Utilities Tests** (MEDIUM PRIORITY)

#### `shared/utils/validator_test.go`
```
Test Functions (10 test cases):
├── TestValidateEmail
│   ├── TestValidateEmail_Valid
│   ├── TestValidateEmail_Invalid_NoAt
│   ├── TestValidateEmail_Invalid_NoDomain
│   └── TestValidateEmail_Invalid_NoTLD
│
├── TestValidatePassword
│   ├── TestValidatePassword_Valid
│   ├── TestValidatePassword_TooShort
│   └── TestValidatePassword_EmptyPassword
│
└── TestSanitizeString
    ├── TestSanitizeString_RemovesSpaces
    └── TestSanitizeString_AlreadyClean
```

**Estimated Coverage:** 95%

#### `shared/utils/response_test.go`
```
Test Functions (4 test cases):
├── TestSuccessResponse
│   ├── TestSuccessResponse_WithData
│   └── TestSuccessResponse_NoData
│
└── TestErrorResponse
    ├── TestErrorResponse_ClientError
    └── TestErrorResponse_ServerError
```

**Estimated Coverage:** 90%

---

### 5. **Middleware Tests** (MEDIUM PRIORITY)

#### `shared/middleware/auth_test.go`
```
Test Functions (10 test cases):
├── TestAuthMiddleware
│   ├── TestAuthMiddleware_ValidToken
│   ├── TestAuthMiddleware_InvalidToken
│   ├── TestAuthMiddleware_ExpiredToken
│   ├── TestAuthMiddleware_MissingToken
│   └── TestAuthMiddleware_MalformedToken
│
├── TestAdminMiddleware
│   ├── TestAdminMiddleware_AdminUser
│   ├── TestAdminMiddleware_RegularUser
│   └── TestAdminMiddleware_NoRole
│
└── TestGenerateToken & ValidateToken
    └── TestTokenGeneration_AndValidation
```

**Estimated Coverage:** 85%

---

### 6. **Model Tests** (LOWER PRIORITY)

#### `booking-service/models/booking_test.go`
```
Test Functions (8 test cases):
├── TestBooking_ToResponse
│   └── TestToResponse_AllFieldsMapped
│
├── TestBooking_HasConflict
│   ├── TestHasConflict_NoConflict
│   ├── TestHasConflict_ExactConflict
│   ├── TestHasConflict_DifferentDate
│   ├── TestHasConflict_DifferentTimeSlot
│   ├── TestHasConflict_DifferentFacility
│   ├── TestHasConflict_CancelledBooking
│   └── TestHasConflict_DatabaseError
```

**Estimated Coverage:** 85%

#### `auth-service/models/user_test.go`
```
Test Functions (6 test cases):
├── TestUser_HashPassword
│   ├── TestHashPassword_Success
│   └── TestHashPassword_EmptyPassword
│
├── TestUser_CheckPassword
│   ├── TestCheckPassword_Correct
│   ├── TestCheckPassword_Incorrect
│   └── TestCheckPassword_EmptyHash
│
└── TestUser_ToResponse
    └── TestToResponse_ExcludesPassword
```

**Estimated Coverage:** 90%

---

## Testing Tools & Setup

### Frontend Tools
```json
{
  "devDependencies": {
    "@testing-library/react": "^16.3.0",
    "@testing-library/jest-dom": "^6.8.0",
    "@testing-library/user-event": "^13.5.0",
    "jest": "^27.5.1",
    "jest-environment-jsdom": "^27.5.1",
    "@types/jest": "^27.5.2",
    "msw": "^2.0.0" // For API mocking
  }
}
```

### Backend Tools
```bash
# Install testing dependencies
go get -u github.com/stretchr/testify
go get -u github.com/DATA-DOG/go-sqlmock
go get -u github.com/gin-gonic/gin
```

### Coverage Commands

#### Frontend
```bash
# Run all tests with coverage
npm test -- --coverage --watchAll=false

# Run specific test file
npm test -- authService.test.ts --coverage

# Generate HTML coverage report
npm test -- --coverage --coverageReporters=html

# Coverage thresholds in package.json
"jest": {
  "coverageThreshold": {
    "global": {
      "branches": 80,
      "functions": 80,
      "lines": 80,
      "statements": 80
    }
  }
}
```

#### Backend
```bash
# Run tests with coverage
go test ./... -cover

# Detailed coverage report
go test ./... -coverprofile=coverage.out
go tool cover -html=coverage.out -o coverage.html

# Coverage by package
go test ./auth-service/handlers -coverprofile=auth-coverage.out
go test ./booking-service/handlers -coverprofile=booking-coverage.out
go test ./facility-service/handlers -coverprofile=facility-coverage.out

# View coverage
go tool cover -func=coverage.out
```

---

## Priority Matrix

### Phase 1: Critical Path (Week 1)
**Target:** 50% overall coverage

| Component | Priority | Est. Time | Coverage Impact |
|-----------|----------|-----------|-----------------|
| Auth Service (Frontend) | P0 | 4h | 15% |
| Booking Service (Frontend) | P0 | 6h | 15% |
| Calendar Helpers | P0 | 3h | 10% |
| Auth Handlers (Backend) | P0 | 6h | 10% |

**Total:** 19 hours → 50% coverage

### Phase 2: Core Features (Week 2)
**Target:** 70% overall coverage

| Component | Priority | Est. Time | Coverage Impact |
|-----------|----------|-----------|-----------------|
| Facility Service (Frontend) | P1 | 4h | 8% |
| Booking Handlers (Backend) | P1 | 8h | 12% |
| ProtectedRoute Component | P1 | 3h | 5% |
| API Config Tests | P1 | 2h | 5% |

**Total:** 17 hours → 70% coverage

### Phase 3: Components & Edge Cases (Week 3)
**Target:** 85% overall coverage

| Component | Priority | Est. Time | Coverage Impact |
|-----------|----------|-----------|-----------------|
| Complex React Components | P2 | 12h | 10% |
| Facility Handlers (Backend) | P2 | 6h | 8% |
| Middleware Tests | P2 | 4h | 5% |
| Model Tests | P2 | 3h | 3% |

**Total:** 25 hours → 85% coverage

---

## Implementation Timeline

### Week 1: Foundation (Days 1-5)
**Mon-Tue:** Frontend Services (Auth + Booking)
- Write ~50 test cases
- Mock API calls
- Test success & error paths

**Wed-Thu:** Utility Functions + Calendar Helpers
- ~60 test cases (pure functions - fast)
- 95% coverage expected

**Fri:** Backend Auth Service
- ~25 test cases
- Setup test database mocks

### Week 2: Core Backend (Days 6-10)
**Mon-Wed:** Booking Service Backend
- ~35 test cases
- Complex logic testing
- Email service mocks

**Thu-Fri:** Facility Service Backend + Shared Utils
- ~35 test cases
- Middleware tests

### Week 3: UI & Polish (Days 11-15)
**Mon-Wed:** React Components
- ~80 test cases
- Component rendering
- User interactions
- State management

**Thu:** Model & Integration Tests
- ~20 test cases
- Edge cases

**Fri:** Review & Fix
- Reach 85%+ coverage
- Fix failing tests
- Documentation

---

## Test File Structure

### Frontend
```
Frontend/
├── src/
│   ├── services/
│   │   ├── __tests__/
│   │   │   ├── authService.test.ts
│   │   │   ├── bookingService.test.ts
│   │   │   ├── facilityService.test.ts
│   │   │   ├── adminService.test.ts
│   │   │   └── calendarService.test.ts
│   │   └── ...
│   ├── utils/
│   │   ├── __tests__/
│   │   │   └── calendarHelpers.test.ts
│   │   └── ...
│   ├── config/
│   │   ├── __tests__/
│   │   │   └── api.test.ts
│   │   └── ...
│   └── components/
│       ├── admin/
│       │   ├── __tests__/
│       │   │   ├── AdminLayout.test.tsx
│       │   │   ├── Toast.test.tsx
│       │   │   ├── ConfirmDialog.test.tsx
│       │   │   └── LoadingSpinner.test.tsx
│       │   └── ...
│       ├── booking/
│       │   ├── __tests__/
│       │   │   ├── CalendarBookingView.test.tsx
│       │   │   ├── TimeSlotPicker.test.tsx
│       │   │   └── BookingDetailModal.test.tsx
│       │   └── ...
│       └── common/
│           ├── __tests__/
│           │   ├── ProtectedRoute.test.tsx
│           │   ├── Header.test.tsx
│           │   └── Footer.test.tsx
│           └── ...
└── setupTests.ts (configured)
```

### Backend
```
Backend/
├── auth-service/
│   ├── handlers/
│   │   ├── auth.go
│   │   └── auth_test.go
│   └── models/
│       ├── user.go
│       └── user_test.go
├── booking-service/
│   ├── handlers/
│   │   ├── booking.go
│   │   ├── booking_test.go
│   │   ├── calendar.go
│   │   └── calendar_test.go
│   ├── models/
│   │   ├── booking.go
│   │   └── booking_test.go
│   └── services/
│       ├── email_service.go
│       └── email_service_test.go
├── facility-service/
│   ├── handlers/
│   │   ├── facility.go
│   │   ├── facility_test.go
│   │   ├── maintenance.go
│   │   └── maintenance_test.go
│   └── models/
│       ├── facility.go
│       └── facility_test.go
└── shared/
    ├── middleware/
    │   ├── auth.go
    │   └── auth_test.go
    └── utils/
        ├── validator.go
        ├── validator_test.go
        ├── response.go
        └── response_test.go
```

---

## Success Metrics

### Coverage Targets
- **Frontend:** 85%+ overall
  - Services: 90%+
  - Utils: 95%+
  - Components: 70%+
  - Pages: 60%+

- **Backend:** 85%+ overall
  - Handlers: 85%+
  - Models: 90%+
  - Utils: 95%+
  - Middleware: 85%+

### Quality Metrics
- All tests pass
- No flaky tests
- Fast execution (<5 min total)
- Clear test names
- Good assertions
- Edge cases covered

---

## Next Steps

1. **Setup Test Environment**
   - Configure Jest properly
   - Setup Go test utilities
   - Create mock helpers

2. **Start with Services**
   - Highest ROI
   - Foundation for other tests

3. **Iterate & Improve**
   - Write tests
   - Run coverage
   - Fill gaps

4. **Integrate with CI/CD**
   - Run tests on PR
   - Block merge if coverage drops
   - Generate reports

---

## Estimated Total Effort

| Phase | Frontend | Backend | Total |
|-------|----------|---------|-------|
| Phase 1 (50%) | 13h | 6h | 19h |
| Phase 2 (70%) | 9h | 8h | 17h |
| Phase 3 (85%) | 15h | 10h | 25h |
| **Total** | **37h** | **24h** | **61h** |

**With buffer:** ~75 hours (2 weeks full-time or 3 weeks part-time)

---

## Conclusion

This comprehensive plan covers:
- ✅ 450+ test cases total
- ✅ >80% code coverage target
- ✅ Prioritized by impact
- ✅ Realistic timeline
- ✅ Clear structure
- ✅ Measurable goals

Focus on **Phase 1 first** - services and utilities give you the most coverage for the least effort. Then build up to components and pages.

**Ready to start? Begin with `authService.test.ts`!** 🚀
