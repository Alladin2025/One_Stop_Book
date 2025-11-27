# Calendar Bookings Feature - Implementation Plan

## Project Overview
Implement a calendar component that displays current bookings and available time slots, enabling users to visualize facility availability and make informed booking decisions.

**Estimated Duration:** 13-18 days (1 developer)  
**Start Date:** November 27, 2025  
**Target Completion:** December 15, 2025

---

## Phase 1: Backend API Development (Days 1-3)

### Day 1: Setup and Service Layer

#### Morning (4 hours)
- [ ] **Create calendar service structure**
  - File: `Backend/booking-service/services/calendar_service.go`
  - Define structs:
    - `CalendarService`
    - `CalendarBooking`
    - `AvailableSlotDetail`
    - `BookingStatistics`
    - `SlotSummary`
  - Implement constructor `NewCalendarService()`

- [ ] **Implement GetBookingsForDateRange method**
  ```go
  func (s *CalendarService) GetBookingsForDateRange(
      facilityID uint,
      startDate, endDate time.Time,
      currentUserID uint,
  ) ([]CalendarBooking, error)
  ```
  - Query bookings between dates
  - Filter by Confirmed and Pending statuses
  - Mark current user's bookings
  - Order by date and time slot

#### Afternoon (4 hours)
- [ ] **Implement GetDetailedAvailableSlots method**
  ```go
  func (s *CalendarService) GetDetailedAvailableSlots(
      facilityID uint,
      date time.Time,
  ) ([]AvailableSlotDetail, error)
  ```
  - Define time slots array (08:00 - 20:00, hourly)
  - Query existing bookings for the date
  - Match bookings to time slots
  - Return slot status (available/booked/pending)

- [ ] **Write unit tests for calendar service**
  - File: `Backend/booking-service/services/calendar_service_test.go`
  - Test date range queries
  - Test slot availability logic
  - Test edge cases (empty results, invalid dates)

**Deliverables:**
- ✅ `calendar_service.go` with core methods
- ✅ Unit tests with 80%+ coverage
- ✅ Documentation comments

---

### Day 2: Handler Implementation

#### Morning (4 hours)
- [ ] **Create calendar handler**
  - File: `Backend/booking-service/handlers/calendar.go`
  - Define `CalendarHandler` struct
  - Implement constructor

- [ ] **Implement GetCalendarBookings endpoint**
  ```go
  // GET /api/bookings/calendar
  func (h *CalendarHandler) GetCalendarBookings(c *gin.Context)
  ```
  - Parse query parameters: facility_id, start_date, end_date, view_type
  - Validate date range (max 90 days)
  - Call CalendarService.GetBookingsForDateRange
  - Fetch facility details via gRPC
  - Format response with facility info
  - Add error handling

#### Afternoon (4 hours)
- [ ] **Implement GetEnhancedAvailableSlots endpoint**
  ```go
  // GET /api/bookings/available-slots-detailed
  func (h *CalendarHandler) GetEnhancedAvailableSlots(c *gin.Context)
  ```
  - Parse facility_id and date from query
  - Validate date (not in the past)
  - Call CalendarService.GetDetailedAvailableSlots
  - Fetch facility operating hours
  - Calculate summary statistics
  - Format response

- [ ] **Add routes to booking service**
  - File: `Backend/booking-service/routes/booking.go`
  - Register calendar endpoints:
    - `GET /calendar`
    - `GET /available-slots-detailed`
  - Apply auth middleware
  - Add rate limiting if needed

**Deliverables:**
- ✅ `calendar.go` handler with endpoints
- ✅ Routes registered and tested
- ✅ Postman collection updated

---

### Day 3: Statistics and Testing

#### Morning (4 hours)
- [ ] **Implement booking statistics**
  ```go
  func (s *CalendarService) CalculateStatistics(
      facilityID uint,
      date time.Time,
      period string,
  ) (*BookingStatistics, error)
  ```
  - Count bookings by status
  - Identify peak hours (most bookings)
  - Calculate utilization rate
  - Support day/week/month periods

- [ ] **Add statistics endpoint**
  ```go
  // GET /api/bookings/statistics
  func (h *CalendarHandler) GetBookingStatistics(c *gin.Context)
  ```
  - Parse optional filters
  - Call statistics service
  - Format response

#### Afternoon (4 hours)
- [ ] **Integration testing**
  - Test all endpoints with curl/Postman
  - Verify response formats match spec
  - Test error scenarios:
    - Invalid facility_id
    - Invalid date format
    - Future date too far
    - Missing parameters
  - Test with sample data in database

- [ ] **Update API documentation**
  - File: `Backend/booking-service/API_REFERENCE.md`
  - Document new endpoints
  - Add request/response examples
  - Update Postman collection

**Deliverables:**
- ✅ Statistics functionality complete
- ✅ All endpoints tested and working
- ✅ API documentation updated

---

## Phase 2: Frontend Service Layer (Days 4-5)

### Day 4: Service Implementation

#### Morning (4 hours)
- [ ] **Create calendar service file**
  - File: `Frontend/src/services/calendarService.ts`
  - Define TypeScript interfaces:
    ```typescript
    interface CalendarBooking {
      id: number;
      date: string;
      time_slot: string;
      status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
      user_name?: string;
      is_current_user: boolean;
    }

    interface AvailableSlotDetail {
      time_slot: string;
      is_available: boolean;
      status: 'available' | 'booked' | 'pending';
      booking_id?: number;
      booked_by?: string;
    }

    interface CalendarBookingsResponse {
      facility_id: number;
      facility_name: string;
      start_date: string;
      end_date: string;
      bookings: CalendarBooking[];
      available_slots: AvailableSlotDetail[];
    }

    interface BookingStatistics {
      total_bookings: number;
      confirmed_bookings: number;
      pending_bookings: number;
      cancelled_bookings: number;
      peak_hours: string[];
      utilization_rate: number;
    }
    ```

#### Afternoon (4 hours)
- [ ] **Implement service methods**
  ```typescript
  class CalendarService {
    async getCalendarBookings(
      facilityId: number,
      startDate: string,
      endDate: string,
      viewType?: 'day' | 'week' | 'month'
    ): Promise<{ success: boolean; data?: CalendarBookingsResponse }>;

    async getDetailedAvailableSlots(
      facilityId: number,
      date: string
    ): Promise<{ success: boolean; data?: { slots: AvailableSlotDetail[] } }>;

    async getBookingStatistics(
      facilityId?: number,
      date?: string,
      period?: 'day' | 'week' | 'month'
    ): Promise<{ success: boolean; data?: BookingStatistics }>;
  }
  ```
  - Add API endpoint URLs to config
  - Implement error handling
  - Add type guards and validation

**Deliverables:**
- ✅ `calendarService.ts` with all methods
- ✅ TypeScript interfaces defined
- ✅ Error handling implemented

---

### Day 5: Service Testing and Utilities

#### Morning (4 hours)
- [ ] **Create utility functions**
  - File: `Frontend/src/utils/calendarHelpers.ts`
  - Date formatting functions
  - Time slot parsing
  - Status color mapping:
    ```typescript
    export const getSlotStatusColor = (status: string): string => {
      switch (status) {
        case 'available': return '#10B981'; // green
        case 'booked': return '#EF4444';    // red
        case 'pending': return '#F59E0B';   // yellow
        case 'mine': return '#3B82F6';      // blue
        default: return '#9CA3AF';          // gray
      }
    };
    ```
  - Calculate date ranges for views
  - Time slot validation

#### Afternoon (4 hours)
- [ ] **Test service integration**
  - Create test component to call services
  - Verify data fetching works
  - Test error scenarios
  - Validate response parsing

- [ ] **Update API config**
  - File: `Frontend/src/config/api.ts`
  - Add calendar endpoints:
    ```typescript
    CALENDAR: {
      GET_BOOKINGS: '/api/bookings/calendar',
      AVAILABLE_SLOTS: '/api/bookings/available-slots-detailed',
      STATISTICS: '/api/bookings/statistics',
    }
    ```

**Deliverables:**
- ✅ Helper utilities created
- ✅ Service integration tested
- ✅ API config updated

---

## Phase 3: Calendar Component Development (Days 6-9)

### Day 6: Component Setup and Month View

#### Morning (4 hours)
- [ ] **Create component structure**
  - File: `Frontend/src/components/booking/CalendarBookingView.tsx`
  - Define props interface:
    ```typescript
    interface CalendarBookingViewProps {
      facilityId: number;
      facilityName: string;
      initialView?: 'day' | 'week' | 'month';
      onSlotSelect?: (date: string, timeSlot: string) => void;
      onBookingClick?: (bookingId: number) => void;
      showLegend?: boolean;
      enableSelection?: boolean;
    }
    ```
  - Set up state management
  - Create basic component structure

#### Afternoon (4 hours)
- [ ] **Implement month view**
  - Integrate FullCalendar with dayGridPlugin
  - Configure calendar options
  - Fetch bookings for current month
  - Display booking count per day
  - Add day click handler
  - Style calendar cells

**Deliverables:**
- ✅ CalendarBookingView component created
- ✅ Month view functional

---

### Day 7: Week and Day Views

#### Morning (4 hours)
- [ ] **Implement week view**
  - Use timeGridWeek plugin
  - Show time slots in grid
  - Display booking blocks
  - Color code by status
  - Add hover effects

#### Afternoon (4 hours)
- [ ] **Implement day view**
  - Use timeGridDay plugin
  - Show detailed hourly breakdown
  - Display all bookings for the day
  - Add booking details on hover
  - Implement click to select slot

**Deliverables:**
- ✅ Week view functional
- ✅ Day view functional
- ✅ View switching working

---

### Day 8: Calendar Styling and Legend

#### Morning (4 hours)
- [ ] **Create calendar styles**
  - File: `Frontend/src/styles/calendar.css`
  - Style calendar container
  - Custom colors for different states
  - Responsive breakpoints
  - Hover and active states
  - Loading and error states

- [ ] **Create legend component**
  - File: `Frontend/src/components/booking/CalendarLegend.tsx`
  - Display color indicators
  - Show status labels
  - Make it collapsible on mobile
  - Position appropriately

#### Afternoon (4 hours)
- [ ] **Implement color coding logic**
  - Apply colors based on booking status
  - Highlight current user's bookings
  - Show past dates in gray
  - Indicate today with special style
  - Add visual feedback for clickable slots

- [ ] **Add loading and empty states**
  - Skeleton loader for calendar
  - Empty state when no bookings
  - Error state with retry button

**Deliverables:**
- ✅ Calendar fully styled
- ✅ Legend component complete
- ✅ All states handled

---

### Day 9: Responsive Design and Polish

#### Morning (4 hours)
- [ ] **Make calendar responsive**
  - Desktop: Full grid layout
  - Tablet: Condensed view
  - Mobile: List view or compact calendar
  - Test on different screen sizes
  - Adjust font sizes and spacing

#### Afternoon (4 hours)
- [ ] **Add animations and transitions**
  - Smooth view transitions
  - Fade in/out effects
  - Loading animations
  - Slot selection animation

- [ ] **Optimize performance**
  - Memoize expensive calculations
  - Lazy load calendar data
  - Debounce date changes
  - Virtual scrolling if needed

**Deliverables:**
- ✅ Fully responsive calendar
- ✅ Smooth animations
- ✅ Performance optimized

---

## Phase 4: Time Slot Picker Component (Days 10-11)

### Day 10: Picker Implementation

#### Morning (4 hours)
- [ ] **Create TimeSlotPicker component**
  - File: `Frontend/src/components/booking/TimeSlotPicker.tsx`
  - Define props interface:
    ```typescript
    interface TimeSlotPickerProps {
      facilityId: number;
      selectedDate: string;
      onSlotSelect: (timeSlot: string) => void;
      selectedSlot?: string;
      showAvailabilityCount?: boolean;
    }
    ```
  - Fetch available slots for date
  - Display slots in grid/list
  - Highlight selected slot

#### Afternoon (4 hours)
- [ ] **Style and enhance picker**
  - Create slot cards with status indicators
  - Add availability count badge
  - Implement click to select
  - Show booking info for unavailable slots
  - Add filtering options (show all vs available only)

**Deliverables:**
- ✅ TimeSlotPicker component complete
- ✅ Styled and interactive

---

### Day 11: Integration and Testing

#### Morning (4 hours)
- [ ] **Integrate picker with calendar**
  - Show picker when day is clicked
  - Pass selected date from calendar
  - Handle slot selection
  - Update parent component state

#### Afternoon (4 hours)
- [ ] **Test picker functionality**
  - Test with various facilities
  - Test with different dates
  - Test slot selection
  - Test error scenarios
  - Mobile responsiveness

**Deliverables:**
- ✅ Picker integrated with calendar
- ✅ All scenarios tested

---

## Phase 5: Booking Details & Modals (Days 12-13)

### Day 12: Modal Component

#### Morning (4 hours)
- [ ] **Create BookingDetailModal component**
  - File: `Frontend/src/components/booking/BookingDetailModal.tsx`
  - Define props interface:
    ```typescript
    interface BookingDetailModalProps {
      bookingId: number;
      isOpen: boolean;
      onClose: () => void;
      allowEdit?: boolean;
      allowCancel?: boolean;
    }
    ```
  - Fetch booking details
  - Display all booking information
  - Show facility details

#### Afternoon (4 hours)
- [ ] **Add edit/cancel functionality**
  - Add edit button (if allowed)
  - Add cancel button (if allowed)
  - Implement cancellation logic
  - Show confirmation dialog
  - Update calendar after action

**Deliverables:**
- ✅ BookingDetailModal complete
- ✅ Edit/cancel working

---

### Day 13: Tooltips and Interactions

#### Morning (4 hours)
- [ ] **Add hover tooltips**
  - Show booking info on hover (desktop)
  - Display user name (if authorized)
  - Show status and time
  - Add arrow pointer

#### Afternoon (4 hours)
- [ ] **Implement click interactions**
  - Available slot → open booking form
  - Booked slot → open details modal
  - Own booking → show edit/cancel options
  - Add visual feedback on click

**Deliverables:**
- ✅ Tooltips working
- ✅ All interactions implemented

---

## Phase 6: Integration & Real-Time Updates (Days 14-16)

### Day 14: BookingPage Integration

#### Morning (4 hours)
- [ ] **Integrate calendar into BookingPage**
  - File: `Frontend/src/pages/BookingPage.tsx`
  - Add calendar view option
  - Toggle between grid and calendar view
  - Pass facility data to calendar
  - Handle slot selection from calendar

#### Afternoon (4 hours)
- [ ] **Connect to booking form**
  - Pre-fill form with selected date/time
  - Auto-select facility
  - Validate selection
  - Submit booking from calendar flow
  - Update calendar after booking

**Deliverables:**
- ✅ Calendar integrated into BookingPage
- ✅ Form connection working

---

### Day 15: Real-Time Updates and Caching

#### Morning (4 hours)
- [ ] **Implement real-time updates**
  - Set up polling (every 30 seconds)
  - Update calendar data automatically
  - Show visual indicator of updates
  - Debounce refresh on user interaction

- [ ] **Add optimistic updates**
  - Immediately show user's booking
  - Mark as pending until confirmed
  - Revert if server rejects

#### Afternoon (4 hours)
- [ ] **Implement caching strategy**
  - Install react-query or SWR
  - Set up cache configuration
  - Cache calendar data (5 min)
  - Invalidate on new booking
  - Pre-fetch adjacent date ranges

**Deliverables:**
- ✅ Real-time updates working
- ✅ Caching implemented

---

### Day 16: Performance and Error Handling

#### Morning (4 hours)
- [ ] **Optimize performance**
  - Lazy load calendar when needed
  - Paginate large date ranges
  - Compress API responses
  - Reduce re-renders
  - Profile and fix bottlenecks

#### Afternoon (4 hours)
- [ ] **Enhance error handling**
  - Network error fallbacks
  - Show cached data with warning
  - Retry failed requests
  - User-friendly error messages
  - Log errors for debugging

**Deliverables:**
- ✅ Performance optimized
- ✅ Robust error handling

---

## Phase 7: Testing & Documentation (Days 17-18)

### Day 17: Comprehensive Testing

#### Morning (4 hours)
- [ ] **Unit tests**
  - Test calendar service functions
  - Test helper utilities
  - Test component rendering
  - Test state management
  - Aim for 80%+ coverage

#### Afternoon (4 hours)
- [ ] **Integration tests**
  - Test API integration
  - Test data flow
  - Test user interactions
  - Test error scenarios

**Deliverables:**
- ✅ All unit tests passing
- ✅ Integration tests complete

---

### Day 18: E2E Testing and Documentation

#### Morning (4 hours)
- [ ] **E2E testing**
  - User views calendar → sees bookings
  - User selects date → sees time slots
  - User clicks slot → booking form opens
  - User creates booking → calendar updates
  - Test on multiple devices
  - Test different user roles

#### Afternoon (4 hours)
- [ ] **Documentation**
  - Update README with calendar feature
  - Document component props and usage
  - Create user guide with screenshots
  - Document troubleshooting steps
  - Update changelog

- [ ] **Final review and deployment**
  - Code review
  - Fix any remaining bugs
  - Merge to development branch
  - Deploy to staging
  - UAT (User Acceptance Testing)
  - Deploy to production

**Deliverables:**
- ✅ E2E tests passing
- ✅ Documentation complete
- ✅ Feature deployed

---

## Resource Requirements

### Development Environment
- Go 1.21+ (Backend)
- Node.js 18+ (Frontend)
- PostgreSQL 15+
- Docker & Docker Compose
- Git

### Libraries/Dependencies
**Backend:**
```go
github.com/gin-gonic/gin
gorm.io/gorm
gorm.io/driver/postgres
```

**Frontend:**
```json
{
  "@fullcalendar/react": "^6.1.0",
  "@fullcalendar/daygrid": "^6.1.0",
  "@fullcalendar/timegrid": "^6.1.0",
  "@fullcalendar/interaction": "^6.1.0",
  "date-fns": "^2.30.0",
  "react-query": "^3.39.0"
}
```

### Tools
- Postman (API testing)
- VS Code
- Git/GitHub
- Browser DevTools

---

## Risk Assessment & Mitigation

### High Priority Risks

**Risk 1: FullCalendar Integration Complexity**
- **Impact:** High
- **Probability:** Medium
- **Mitigation:** 
  - Start with basic calendar first
  - Review FullCalendar documentation thoroughly
  - Use official examples as reference
  - Allocate buffer time for troubleshooting

**Risk 2: Performance with Large Datasets**
- **Impact:** High
- **Probability:** Medium
- **Mitigation:**
  - Implement pagination from start
  - Add database indexing on date columns
  - Use caching aggressively
  - Load test with realistic data volumes

**Risk 3: Real-Time Sync Issues**
- **Impact:** Medium
- **Probability:** Medium
- **Mitigation:**
  - Implement optimistic updates
  - Clear cache invalidation strategy
  - Add conflict resolution logic
  - Test concurrent booking scenarios

### Medium Priority Risks

**Risk 4: Cross-Browser Compatibility**
- **Impact:** Medium
- **Probability:** Low
- **Mitigation:**
  - Test on major browsers early
  - Use standard CSS features
  - Add polyfills if needed

**Risk 5: Mobile Responsiveness**
- **Impact:** Medium
- **Probability:** Low
- **Mitigation:**
  - Design mobile-first
  - Test on real devices
  - Use FullCalendar's responsive features

---

## Success Criteria

### Technical Metrics
- [ ] Calendar loads in < 2 seconds
- [ ] API response time < 500ms
- [ ] Real-time updates within 30 seconds
- [ ] 95%+ availability detection accuracy
- [ ] Zero double-booking incidents
- [ ] 80%+ code test coverage
- [ ] Mobile responsive (320px+)

### User Experience Metrics
- [ ] Intuitive slot selection
- [ ] Clear visual indicators
- [ ] Smooth interactions
- [ ] Accessible (WCAG AA)
- [ ] Cross-browser compatible
- [ ] Works on slow connections

### Business Metrics
- [ ] Booking conversion rate +25%
- [ ] Time to book reduced by 40%
- [ ] User satisfaction > 4.5/5
- [ ] Reduced support tickets
- [ ] Increased feature adoption

---

## Post-Implementation Tasks

### Week 1 After Launch
- [ ] Monitor error rates
- [ ] Collect user feedback
- [ ] Track performance metrics
- [ ] Fix critical bugs
- [ ] Optimize based on usage patterns

### Week 2-4 After Launch
- [ ] Analyze user behavior
- [ ] Identify improvement areas
- [ ] Plan enhancements
- [ ] Update documentation
- [ ] Train support team

### Future Enhancements
- [ ] Drag-and-drop booking
- [ ] Multi-facility view
- [ ] Recurring bookings
- [ ] Calendar export (iCal)
- [ ] Mobile app integration
- [ ] Voice booking
- [ ] Heatmap analytics

---

## Daily Standup Template

```
### Today's Goals
- [ ] Task 1
- [ ] Task 2
- [ ] Task 3

### Progress Update
- Completed: ...
- In Progress: ...
- Blocked: ...

### Tomorrow's Plan
- [ ] Next task 1
- [ ] Next task 2

### Notes/Questions
- ...
```

---

## Code Review Checklist

### Backend
- [ ] Code follows Go best practices
- [ ] Error handling is comprehensive
- [ ] Database queries are optimized
- [ ] Indexes are added where needed
- [ ] API responses match spec
- [ ] Unit tests cover edge cases
- [ ] No SQL injection vulnerabilities
- [ ] Logging is appropriate

### Frontend
- [ ] Code follows React best practices
- [ ] TypeScript types are strict
- [ ] Components are properly memoized
- [ ] No console errors or warnings
- [ ] Accessibility standards met
- [ ] Mobile responsive
- [ ] Performance is acceptable
- [ ] Error handling is user-friendly

---

## Deployment Checklist

### Pre-Deployment
- [ ] All tests passing
- [ ] Code reviewed and approved
- [ ] Documentation updated
- [ ] Environment variables configured
- [ ] Database migrations ready
- [ ] Backup plan prepared

### Deployment
- [ ] Deploy backend changes
- [ ] Run database migrations
- [ ] Deploy frontend changes
- [ ] Verify health checks
- [ ] Test critical paths
- [ ] Monitor error rates

### Post-Deployment
- [ ] Smoke tests passed
- [ ] Performance metrics normal
- [ ] No critical errors
- [ ] User feedback positive
- [ ] Team notified
- [ ] Documentation updated

---

## Contact & Support

**Project Lead:** [Your Name]  
**Backend Developer:** [Name]  
**Frontend Developer:** [Name]  
**QA Engineer:** [Name]  

**Communication Channels:**
- Daily Standups: 9:00 AM
- Slack Channel: #calendar-feature
- Email: team@example.com

**Issue Tracking:**
- Jira Board: [Link]
- Bug Reports: [Link]
- Feature Requests: [Link]

---

**Document Version:** 1.0  
**Last Updated:** November 27, 2025  
**Status:** Active Implementation  
**Next Review:** December 15, 2025
