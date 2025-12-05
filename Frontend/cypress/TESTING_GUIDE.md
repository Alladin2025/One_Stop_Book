# Cypress E2E Testing Documentation

## 📹 Video Recording

Videos are now **enabled** and will be saved automatically when you run tests.

### Video Location
- **Path**: `cypress/videos/`
- **Format**: `.mp4` files
- **Compression**: 32 (balanced quality/size)

### How to Generate Videos

**Option 1: Run all tests (generates videos for each spec)**
```bash
npx cypress run
```

**Option 2: Run specific test file**
```bash
npx cypress run --spec "cypress/e2e/all_pages.cy.js"
npx cypress run --spec "cypress/e2e/user_flows.cy.js"
npx cypress run --spec "cypress/e2e/component_tests.cy.js"
```

**Option 3: Run in headed mode (watch live + save video)**
```bash
npx cypress run --headed
```

Videos are automatically saved to `cypress/videos/` after each test run!

## 📸 Screenshots

Screenshots are automatically captured on test failures:
- **Path**: `cypress/screenshots/`
- **Trigger**: Automatic on test failure

## 🧪 Complete Test Coverage

### Test Files Overview

| File | Purpose | Test Count |
|------|---------|------------|
| `all_pages.cy.js` | All page smoke tests | 60+ tests |
| `user_flows.cy.js` | Complete user journeys | 25+ tests |
| `component_tests.cy.js` | Component & UI tests | 45+ tests |

**Total: 130+ test cases covering your entire frontend!**

## 📋 What's Tested

### ✅ Pages (all_pages.cy.js)
- **Public Pages**
  - Home page (hero, features, navigation)
  - Grounds listing page
  - Browse grounds with filters
  - Login page (form validation)
  - Register page (password validation)

- **User Pages** (Protected)
  - Booking page (filters, facility cards)
  - Profile page (view, edit)
  - History page (bookings, cancel)

- **Admin Pages** (Protected)
  - Admin dashboard (stats, quick actions)
  - Users management
  - Facilities management
  - Bookings management
  - Maintenance management

- **Route Protection**
  - Unauthenticated redirects
  - Role-based access control

### ✅ User Flows (user_flows.cy.js)
- **Registration Flow**
  - Complete registration process
  - Validation errors
  
- **Login Flow**
  - User login → booking page
  - Admin login → admin dashboard
  
- **Booking Flow**
  - Browse facilities
  - Apply filters
  - View facility details
  - Open booking calendar
  
- **Profile Flow**
  - View profile
  - Edit information
  - Update successfully
  
- **Booking Management**
  - View history
  - Cancel bookings
  
- **Admin Workflows**
  - Manage facilities
  - Manage users
  - View pending bookings
  
- **Navigation**
  - Public navigation
  - User navigation
  - Admin navigation
  
- **Error Handling**
  - Login errors
  - Network errors
  - Graceful degradation

### ✅ Components (component_tests.cy.js)
- **Forms**
  - Login form validation
  - Register form validation
  - Profile form edit/cancel
  - Password visibility toggle
  - Loading states
  
- **Facility Components**
  - Facility cards display
  - Amenities badges
  - Modal open/close
  - Empty states
  
- **Filters**
  - Rating filter
  - Amenities filter
  - Availability filter
  - Combined filters
  - No results state
  
- **Booking History**
  - Status badges (Confirmed, Pending, Cancelled)
  - Date formatting
  - Empty state
  
- **Admin Components**
  - Dashboard stat cards
  - Quick action buttons
  - Search inputs
  
- **Responsive Design**
  - Mobile (375px)
  - Tablet (768px)
  - Desktop (1280px)
  
- **Loading States**
  - Loading spinners
  - Disabled buttons during submit

## 🚀 Running Tests

### Prerequisites
Make sure your React dev server is running:
```bash
npm start
```

### Run All Tests
```bash
# Headless mode (faster, generates videos)
npx cypress run

# Interactive mode (best for development)
npx cypress open
```

### Run Specific Test Suite
```bash
npx cypress run --spec "cypress/e2e/all_pages.cy.js"
npx cypress run --spec "cypress/e2e/user_flows.cy.js"
npx cypress run --spec "cypress/e2e/component_tests.cy.js"
```

### Run Tests with Different Browsers
```bash
npx cypress run --browser chrome
npx cypress run --browser firefox
npx cypress run --browser edge
```

### Run Tests in Parallel (CI/CD)
```bash
npx cypress run --record --parallel
```

## 📊 Test Results

After running tests, you'll find:
- **Videos**: `cypress/videos/*.mp4`
- **Screenshots** (on failure): `cypress/screenshots/*.png`
- **Console output**: Pass/fail status for each test

## 🔧 Configuration

All settings are in `cypress.config.js`:
```javascript
{
  baseUrl: 'http://localhost:3000',
  video: true,                    // ✅ Video recording enabled
  videosFolder: 'cypress/videos', // Video save location
  videoCompression: 32,           // Compression level
  screenshotOnRunFailure: true,   // Auto screenshot on fail
  viewportWidth: 1280,
  viewportHeight: 720
}
```

## 🎯 Custom Commands

Custom Cypress commands are available in `cypress/support/commands.js`:

### `cy.setAuth(options)`
Sets authentication state in localStorage
```javascript
cy.setAuth({ 
  token: 'fake-token', 
  role: 'user', // or 'admin'
  userId: '1', 
  name: 'Test User', 
  email: 'test@example.com' 
});
```

### `cy.clearAuth()`
Clears all authentication data
```javascript
cy.clearAuth();
```

## 📈 Coverage Summary

### Pages: 13/13 ✅
- Home
- Grounds
- Browse Grounds
- Login
- Register
- Booking (User)
- Profile (User)
- History (User)
- Admin Dashboard
- Admin Users
- Admin Facilities
- Admin Bookings
- Admin Maintenance

### User Flows: 10+ ✅
- Registration
- Login (User & Admin)
- Complete booking journey
- Profile management
- Booking cancellation
- Admin facility management
- Admin user management
- Navigation flows
- Error handling

### Components: 20+ ✅
- All forms with validation
- Facility cards and modals
- All filters
- Status badges
- Loading states
- Responsive layouts
- Search components
- Empty states

## 🎬 Viewing Test Videos

1. Run tests: `npx cypress run`
2. Navigate to: `cypress/videos/`
3. Open any `.mp4` file to watch the test execution

Each video shows:
- Page visits
- User interactions (clicks, typing)
- Form submissions
- Navigation
- Assertions passing/failing

## 🐛 Debugging Failed Tests

1. **Check screenshots**: `cypress/screenshots/`
2. **Watch video**: `cypress/videos/`
3. **Run in headed mode**: `npx cypress run --headed`
4. **Use interactive mode**: `npx cypress open`
5. **Check console logs** in the Cypress runner

## ✨ Best Practices Applied

- ✅ API mocking with `cy.intercept()`
- ✅ Proper wait strategies (`cy.wait()`, `cy.contains()`)
- ✅ Custom commands for auth
- ✅ Descriptive test names
- ✅ Organized test structure
- ✅ beforeEach hooks for setup
- ✅ Role-based testing
- ✅ Error scenarios covered
- ✅ Responsive design testing
- ✅ Loading states verified

## 🎉 You're All Set!

Your frontend has **comprehensive E2E test coverage** with:
- ✅ **130+ tests** covering all pages and flows
- ✅ **Video recording** enabled
- ✅ **Screenshot capture** on failures
- ✅ **API mocking** for reliable tests
- ✅ **Custom commands** for easy auth testing
- ✅ **Responsive design** testing

Run `npx cypress run` to execute all tests and generate videos! 🚀
