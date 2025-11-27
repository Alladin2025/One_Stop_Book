# Calendar Booking Display Feature Specification

## Overview
Implement a calendar component that displays current bookings and available time slots, allowing users to easily visualize facility availability and make informed booking decisions.

## Objectives
- Provide a visual calendar interface showing booked and available time slots
- Enable users to see real-time availability for facilities
- Improve user experience with intuitive time slot selection
- Reduce booking conflicts and double-bookings
- Support multiple view modes (day, week, month)

## Feature Scope

### 1. Calendar Display Requirements

#### Visual Elements
- **Monthly View**: Overview of days with booking counts
- **Weekly View**: Time slots broken down by day
- **Daily View**: Detailed hourly breakdown with availability
- **Color Coding**:
  - Available slots: Green (#10B981)
  - Booked slots: Red (#EF4444)
  - Pending bookings: Yellow (#F59E0B)
  - Current user's bookings: Blue (#3B82F6)
  - Past dates: Gray (#9CA3AF)

#### Time Slot Display
- Show predefined time slots (8:00 AM - 8:00 PM)
- Display booking details on hover/click
- Indicate partially available time periods
- Show facility capacity utilization

### 2. API Endpoints

#### 2.1 Get Bookings for Calendar
```
GET /api/bookings/calendar
Query Parameters:
  - facility_id (required): int
  - start_date (required): string (YYYY-MM-DD)
  - end_date (required): string (YYYY-MM-DD)
  - view_type (optional): string (day|week|month)

Response:
{
  "success": true,
  "message": "Calendar bookings retrieved",
  "data": {
    "facility_id": 1,
    "facility_name": "Basketball Court A",
    "start_date": "2025-12-01",
    "end_date": "2025-12-31",
    "bookings": [
      {
        "id": 123,
        "date": "2025-12-05",
        "time_slot": "09:00 - 10:00",
        "status": "Confirmed",
        "user_name": "John Doe",
        "is_current_user": false
      }
    ],
    "available_slots": [
      {
        "date": "2025-12-05",
        "time_slot": "10:00 - 11:00",
        "is_available": true
      }
    ]
  }
}
```

#### 2.2 Get Available Slots (Enhanced)
```
GET /api/bookings/available-slots
Query Parameters:
  - facility_id (required): int
  - date (required): string (YYYY-MM-DD)
  - duration (optional): int (minutes, default: 60)

Response:
{
  "success": true,
  "data": {
    "facility_id": 1,
    "date": "2025-12-05",
    "facility_hours": {
      "open_time": "08:00",
      "close_time": "20:00"
    },
    "slots": [
      {
        "time_slot": "08:00 - 09:00",
        "is_available": true,
        "status": "available"
      },
      {
        "time_slot": "09:00 - 10:00",
        "is_available": false,
        "status": "booked",
        "booking_id": 123,
        "booked_by": "John Doe"
      },
      {
        "time_slot": "10:00 - 11:00",
        "is_available": false,
        "status": "pending",
        "booking_id": 124
      }
    ],
    "summary": {
      "total_slots": 12,
      "available_count": 8,
      "booked_count": 3,
      "pending_count": 1
    }
  }
}
```

#### 2.3 Get Booking Statistics
```
GET /api/bookings/statistics
Query Parameters:
  - facility_id (optional): int
  - date (optional): string (YYYY-MM-DD)
  - period (optional): string (day|week|month)

Response:
{
  "success": true,
  "data": {
    "total_bookings": 45,
    "confirmed_bookings": 30,
    "pending_bookings": 10,
    "cancelled_bookings": 5,
    "peak_hours": ["10:00 - 11:00", "14:00 - 15:00"],
    "utilization_rate": 75.5
  }
}
```

### 3. Frontend Components

#### 3.1 CalendarBookingView Component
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

// Location: Frontend/src/components/booking/CalendarBookingView.tsx
```

**Features:**
- Display calendar with bookings overlay
- Support multiple view types
- Interactive slot selection
- Booking details tooltip/modal
- Legend for color coding
- Responsive design

#### 3.2 TimeSlotPicker Component
```typescript
interface TimeSlotPickerProps {
  facilityId: number;
  selectedDate: string;
  onSlotSelect: (timeSlot: string) => void;
  selectedSlot?: string;
  showAvailabilityCount?: boolean;
}

// Location: Frontend/src/components/booking/TimeSlotPicker.tsx
```

**Features:**
- List view of all time slots for a specific date
- Clear availability indicators
- Quick selection functionality
- Real-time availability updates

#### 3.3 BookingDetailModal Component
```typescript
interface BookingDetailModalProps {
  bookingId: number;
  isOpen: boolean;
  onClose: () => void;
  allowEdit?: boolean;
  allowCancel?: boolean;
}

// Location: Frontend/src/components/booking/BookingDetailModal.tsx
```

**Features:**
- Display detailed booking information
- Show user details (if authorized)
- Edit/cancel options (based on permissions)
- Status history

### 4. Backend Implementation

#### 4.1 Calendar Handler
```go
// Location: Backend/booking-service/handlers/calendar.go

type CalendarHandler struct {
    BookingService *services.BookingService
    FacilityService *services.FacilityService
}

// GetCalendarBookings returns bookings for calendar display
func (h *CalendarHandler) GetCalendarBookings(c *gin.Context) {
    // Implementation
}

// GetEnhancedAvailableSlots returns detailed availability information
func (h *CalendarHandler) GetEnhancedAvailableSlots(c *gin.Context) {
    // Implementation
}

// GetBookingStatistics returns statistics for date range
func (h *CalendarHandler) GetBookingStatistics(c *gin.Context) {
    // Implementation
}
```

#### 4.2 Calendar Service
```go
// Location: Backend/booking-service/services/calendar_service.go

type CalendarService struct {
    DB *gorm.DB
}

type CalendarBooking struct {
    ID           uint      `json:"id"`
    Date         string    `json:"date"`
    TimeSlot     string    `json:"time_slot"`
    Status       string    `json:"status"`
    UserName     string    `json:"user_name,omitempty"`
    IsCurrentUser bool     `json:"is_current_user"`
}

type AvailableSlotDetail struct {
    TimeSlot     string `json:"time_slot"`
    IsAvailable  bool   `json:"is_available"`
    Status       string `json:"status"`
    BookingID    *uint  `json:"booking_id,omitempty"`
    BookedBy     string `json:"booked_by,omitempty"`
}

type BookingStatistics struct {
    TotalBookings     int      `json:"total_bookings"`
    ConfirmedBookings int      `json:"confirmed_bookings"`
    PendingBookings   int      `json:"pending_bookings"`
    CancelledBookings int      `json:"cancelled_bookings"`
    PeakHours         []string `json:"peak_hours"`
    UtilizationRate   float64  `json:"utilization_rate"`
}

func (s *CalendarService) GetBookingsForDateRange(
    facilityID uint,
    startDate, endDate time.Time,
    currentUserID uint,
) ([]CalendarBooking, error) {
    // Implementation
}

func (s *CalendarService) GetDetailedAvailableSlots(
    facilityID uint,
    date time.Time,
) ([]AvailableSlotDetail, error) {
    // Implementation
}

func (s *CalendarService) CalculateStatistics(
    facilityID uint,
    date time.Time,
    period string,
) (*BookingStatistics, error) {
    // Implementation
}
```

#### 4.3 Database Queries

**Get Calendar Bookings:**
```sql
SELECT 
    b.id,
    b.date,
    b.time_slot,
    b.status,
    u.name as user_name,
    CASE WHEN b.user_id = ? THEN true ELSE false END as is_current_user
FROM bookings b
LEFT JOIN users u ON b.user_id = u.id
WHERE b.facility_id = ?
    AND b.date BETWEEN ? AND ?
    AND b.status IN ('Confirmed', 'Pending')
ORDER BY b.date, b.time_slot;
```

**Get Slot Statistics:**
```sql
SELECT 
    time_slot,
    COUNT(*) as booking_count,
    SUM(CASE WHEN status = 'Confirmed' THEN 1 ELSE 0 END) as confirmed_count
FROM bookings
WHERE facility_id = ?
    AND date BETWEEN ? AND ?
GROUP BY time_slot
ORDER BY booking_count DESC;
```

### 5. Frontend Services

#### 5.1 Calendar Service
```typescript
// Location: Frontend/src/services/calendarService.ts

export interface CalendarBooking {
  id: number;
  date: string;
  time_slot: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
  user_name?: string;
  is_current_user: boolean;
}

export interface AvailableSlotDetail {
  time_slot: string;
  is_available: boolean;
  status: 'available' | 'booked' | 'pending';
  booking_id?: number;
  booked_by?: string;
}

export interface CalendarBookingsResponse {
  facility_id: number;
  facility_name: string;
  start_date: string;
  end_date: string;
  bookings: CalendarBooking[];
  available_slots: AvailableSlotDetail[];
}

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

export default new CalendarService();
```

### 6. UI/UX Design Specifications

#### 6.1 Calendar View Layout
```
┌─────────────────────────────────────────────────────┐
│ Facility Name: Basketball Court A     [Day|Week|Month]│
├─────────────────────────────────────────────────────┤
│  Legend: [■ Available] [■ Booked] [■ Pending] [■ Mine]│
├─────────────────────────────────────────────────────┤
│                                                      │
│   Sun   Mon   Tue   Wed   Thu   Fri   Sat          │
│    1     2     3     4     5     6     7            │
│   [2]   [5]   [3]   [8]   [4]   [6]   [1]          │
│                                                      │
│    8     9    10    11    12    13    14            │
│   [7]   [4]   [9]   [2]   [3]   [5]   [0]          │
│                                                      │
└─────────────────────────────────────────────────────┘

Numbers indicate booking count for each day
```

#### 6.2 Time Slot View (Daily)
```
┌─────────────────────────────────────────────────────┐
│ December 5, 2025 - Basketball Court A               │
├──────────────┬──────────────────────────────────────┤
│ 08:00-09:00  │ [Available] Click to book           │
├──────────────┼──────────────────────────────────────┤
│ 09:00-10:00  │ [Booked] John Doe                   │
├──────────────┼──────────────────────────────────────┤
│ 10:00-11:00  │ [Pending] Waiting approval          │
├──────────────┼──────────────────────────────────────┤
│ 11:00-12:00  │ [Available] Click to book           │
├──────────────┼──────────────────────────────────────┤
│ 12:00-13:00  │ [My Booking] View details           │
└──────────────┴──────────────────────────────────────┘
```

#### 6.3 Responsive Design
- **Desktop**: Full calendar grid view with side panel for details
- **Tablet**: Condensed calendar with expandable slots
- **Mobile**: List view with date selector and time slot cards

### 7. User Interactions

#### 7.1 Viewing Bookings
1. User selects a facility
2. Calendar loads with current month view
3. Days with bookings show count indicator
4. User can switch between day/week/month views

#### 7.2 Selecting a Time Slot
1. User clicks on a day in calendar
2. Detailed time slot view appears
3. Available slots highlighted in green
4. User clicks on available slot
5. Booking form pre-fills with selected date/time

#### 7.3 Viewing Booking Details
1. User clicks on a booked slot
2. Modal/tooltip displays:
   - Booking ID
   - Date and time
   - Status
   - User name (if authorized)
   - Facility details
3. Options to edit/cancel (if applicable)

### 8. Real-Time Updates

#### 8.1 Polling Strategy
```typescript
// Update calendar every 30 seconds
useEffect(() => {
  const interval = setInterval(() => {
    refreshCalendarData();
  }, 30000);
  
  return () => clearInterval(interval);
}, [facilityId, selectedDate]);
```

#### 8.2 Optimistic Updates
- Immediately reflect user's booking in calendar
- Show as "pending" until server confirms
- Revert if booking fails

### 9. Performance Optimization

#### 9.1 Caching Strategy
- Cache calendar data for 5 minutes
- Invalidate cache on new booking
- Use React Query or SWR for data fetching

#### 9.2 Lazy Loading
- Load only visible date range
- Pre-fetch adjacent weeks/months
- Virtual scrolling for large time ranges

#### 9.3 Data Pagination
```typescript
// Load bookings in chunks
const getCalendarBookings = async (
  facilityId: number,
  page: number,
  limit: number = 30
) => {
  // Fetch 30 days at a time
};
```

### 10. Testing Strategy

#### 10.1 Unit Tests
- [ ] Test calendar service functions
- [ ] Test date range calculations
- [ ] Test slot availability logic
- [ ] Test color coding algorithm
- [ ] Test statistics calculations

#### 10.2 Integration Tests
- [ ] Test API endpoint responses
- [ ] Test calendar data fetching
- [ ] Test slot selection flow
- [ ] Test booking creation from calendar
- [ ] Test real-time updates

#### 10.3 E2E Tests
- [ ] User views calendar → sees bookings
- [ ] User selects date → sees time slots
- [ ] User clicks available slot → booking form opens
- [ ] User views own booking → can edit/cancel
- [ ] Calendar updates after new booking
- [ ] Mobile responsive behavior

#### 10.4 Manual Testing Checklist
- [ ] Calendar displays all bookings correctly
- [ ] Color coding is accurate
- [ ] Available slots are clickable
- [ ] Booked slots show details on click
- [ ] View switching (day/week/month) works
- [ ] Date navigation works smoothly
- [ ] Mobile view is usable
- [ ] Legend is clear and accurate
- [ ] Real-time updates work
- [ ] Performance is acceptable with many bookings

### 11. Security & Privacy

#### 11.1 Data Visibility Rules
- **Regular Users:**
  - See all booking slots (available/booked)
  - See only their own booking details
  - Cannot see other users' names for bookings
  
- **Admin/Staff:**
  - See all booking details
  - See user names for all bookings
  - Can modify any booking from calendar

#### 11.2 Authorization Checks
```go
// Check if user can view booking details
func (h *CalendarHandler) canViewBookingDetails(
    userID, bookingUserID uint,
    userRole string,
) bool {
    return userID == bookingUserID || 
           userRole == "admin" || 
           userRole == "staff"
}
```

### 12. Error Handling

#### 12.1 API Errors
- Network failures: Show cached data with warning
- Invalid date range: Display error message
- No bookings found: Show empty state

#### 12.2 User Feedback
```typescript
// Error states
if (error) {
  return (
    <div className="calendar-error">
      <AlertCircle />
      <p>Failed to load calendar. Please try again.</p>
      <button onClick={retry}>Retry</button>
    </div>
  );
}

// Loading state
if (loading) {
  return <CalendarSkeleton />;
}

// Empty state
if (bookings.length === 0) {
  return (
    <div className="calendar-empty">
      <Calendar />
      <p>No bookings yet. Be the first to book!</p>
    </div>
  );
}
```

### 13. Accessibility

#### 13.1 Keyboard Navigation
- Tab through date cells
- Enter to select date
- Arrow keys to navigate calendar
- Escape to close modals

#### 13.2 Screen Reader Support
- ARIA labels for calendar cells
- Announce booking status changes
- Descriptive button labels

```tsx
<div
  role="button"
  tabIndex={0}
  aria-label={`${isAvailable ? 'Available' : 'Booked'} time slot ${timeSlot}`}
  aria-pressed={isSelected}
  onClick={handleClick}
  onKeyPress={handleKeyPress}
>
  {timeSlot}
</div>
```

### 14. Configuration

#### 14.1 Environment Variables
```env
# Calendar settings
CALENDAR_DEFAULT_VIEW=month
CALENDAR_REFRESH_INTERVAL=30000
CALENDAR_MAX_DATE_RANGE=90
CALENDAR_ENABLE_STATISTICS=true
```

#### 14.2 Facility-Specific Settings
```json
{
  "facility_id": 1,
  "calendar_settings": {
    "time_slot_duration": 60,
    "buffer_time": 15,
    "advance_booking_days": 30,
    "same_day_booking": true,
    "show_user_names": false,
    "allow_overlapping": false
  }
}
```

## Implementation Phases

### Phase 1: Backend API Development (2-3 days)
1. Create calendar handler and service
2. Implement GetCalendarBookings endpoint
3. Enhance GetAvailableSlots endpoint
4. Add booking statistics endpoint
5. Write unit tests
6. Test API endpoints

### Phase 2: Frontend Service Layer (1-2 days)
1. Create calendarService.ts
2. Define TypeScript interfaces
3. Implement API integration functions
4. Add error handling
5. Write service tests

### Phase 3: Calendar Component Development (3-4 days)
1. Create CalendarBookingView component
2. Implement month view layout
3. Add week view layout
4. Add day view layout
5. Implement color coding
6. Add legend component
7. Make responsive

### Phase 4: Time Slot Picker (1-2 days)
1. Create TimeSlotPicker component
2. Implement slot list display
3. Add availability indicators
4. Handle slot selection
5. Add animations/transitions

### Phase 5: Booking Details & Interaction (2 days)
1. Create BookingDetailModal
2. Add hover tooltips
3. Implement click handlers
4. Add edit/cancel functionality
5. Test user flows

### Phase 6: Integration & Polish (2-3 days)
1. Integrate calendar into BookingPage
2. Connect slot selection to booking form
3. Add real-time updates
4. Implement caching
5. Optimize performance
6. Add loading states

### Phase 7: Testing & Documentation (2 days)
1. Write integration tests
2. Perform E2E testing
3. Test on different devices
4. Fix bugs
5. Update documentation
6. Create user guide

**Total Estimated Time: 13-18 days**

## Success Metrics
- Calendar loads in < 2 seconds
- Real-time updates within 30 seconds
- 95% accuracy in availability display
- Zero double-booking conflicts
- User satisfaction score > 4.5/5
- Booking conversion rate increase by 25%

## Future Enhancements
- Drag-and-drop booking creation
- Multi-facility calendar view
- Recurring booking patterns
- Calendar export (iCal format)
- Booking reminders integration
- Heatmap view for popular times
- Capacity planning tools for admins
- Integration with Google Calendar
- Mobile app push notifications
- Voice-activated booking

## Technical Dependencies
```json
{
  "frontend": {
    "@fullcalendar/react": "^6.1.0",
    "@fullcalendar/daygrid": "^6.1.0",
    "@fullcalendar/timegrid": "^6.1.0",
    "@fullcalendar/interaction": "^6.1.0",
    "date-fns": "^2.30.0",
    "react-query": "^3.39.0"
  },
  "backend": {
    "gorm.io/gorm": "latest",
    "github.com/gin-gonic/gin": "latest"
  }
}
```

## Resources
- [FullCalendar Documentation](https://fullcalendar.io/docs)
- [React Query Docs](https://tanstack.com/query/latest)
- [date-fns Documentation](https://date-fns.org/)
- [ARIA Calendar Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/calendar/)

---

## Quick Implementation Checklist

### Backend (Priority Tasks)
- [ ] Create `handlers/calendar.go`
- [ ] Create `services/calendar_service.go`
- [ ] Add `/api/bookings/calendar` endpoint
- [ ] Enhance `/api/bookings/available-slots` endpoint
- [ ] Add `/api/bookings/statistics` endpoint
- [ ] Write unit tests for calendar service
- [ ] Test API endpoints with Postman

### Frontend (Priority Tasks)
- [ ] Create `services/calendarService.ts`
- [ ] Define TypeScript interfaces
- [ ] Create `components/booking/CalendarBookingView.tsx`
- [ ] Create `components/booking/TimeSlotPicker.tsx`
- [ ] Integrate into `pages/BookingPage.tsx`
- [ ] Add color coding logic
- [ ] Implement slot selection handler
- [ ] Test responsive design

### Integration (Priority Tasks)
- [ ] Connect calendar to booking form
- [ ] Add real-time updates
- [ ] Implement error handling
- [ ] Add loading states
- [ ] Test user flows
- [ ] Deploy to staging
- [ ] Perform UAT

---

**Document Version:** 1.0  
**Last Updated:** November 27, 2025  
**Status:** Ready for Implementation  
**Estimated Effort:** 13-18 days (1 developer)
