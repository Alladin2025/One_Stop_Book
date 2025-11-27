# Calendar Integration Guide for BookingPage

## Overview
This guide shows how to integrate the new calendar components into the existing BookingPage.

## Quick Integration Steps

### Step 1: Import the CalendarIntegration Component

Add to the imports section of `BookingPage.tsx`:

```typescript
import CalendarIntegration from '../components/booking/CalendarIntegration';
```

### Step 2: Add a View State

Add a state to toggle between grid view and calendar view:

```typescript
const [viewMode, setViewMode] = useState<'grid' | 'calendar'>('grid');
```

### Step 3: Add View Toggle Button

Add a button in the header to switch between views:

```typescript
<div className="flex justify-between items-center mb-6">
  <h1 className="text-2xl font-bold">Browse Facilities</h1>
  
  <div className="flex gap-2">
    <button
      onClick={() => setViewMode('grid')}
      className={`px-4 py-2 rounded-lg ${
        viewMode === 'grid' 
          ? 'bg-indigo-600 text-white' 
          : 'bg-white border border-gray-300'
      }`}
    >
      Grid View
    </button>
    <button
      onClick={() => setViewMode('calendar')}
      className={`px-4 py-2 rounded-lg ${
        viewMode === 'calendar' 
          ? 'bg-indigo-600 text-white' 
          : 'bg-white border border-gray-300'
      }`}
    >
      Calendar View
    </button>
  </div>
</div>
```

### Step 4: Replace the Booking Calendar Section

Replace the current `if (showBookingCalendar)` section with:

```typescript
if (showBookingCalendar && viewMode === 'calendar') {
  return (
    <UserLayout>
      <main className="py-6">
        <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <CalendarIntegration
              facilityId={parseInt(showBookingCalendar.id)}
              facilityName={showBookingCalendar.name}
              onSlotSelect={(date, timeSlot) => {
                setSelectedDate(date);
                // Parse the time slot to get start time
                const [startTime] = timeSlot.split(' - ');
                setSelectedTime(startTime);
                // Optionally auto-submit or show a confirmation
                alert(`Selected: ${date} at ${timeSlot}`);
              }}
              onBack={handleBackToGrounds}
            />
          </div>
        </div>
      </main>
    </UserLayout>
  );
}
```

### Step 5: Update handleFacilitySelect

Modify the function to check view mode:

```typescript
const handleFacilitySelect = (facility: Facility) => {
  if (viewMode === 'calendar') {
    setShowBookingCalendar(facility);
  } else {
    // Existing grid view logic
    setSelectedFacility(facility);
    setCurrentImage(facility.image_url || facility.images?.[0] || '');
  }
};
```

## Alternative: Add Calendar Tab to Facility Modal

You can also add the calendar as a tab within the facility details modal:

```typescript
const [activeTab, setActiveTab] = useState<'details' | 'calendar'>('details');

// In your facility modal:
<div className="tabs">
  <button onClick={() => setActiveTab('details')}>Details</button>
  <button onClick={() => setActiveTab('calendar')}>Calendar</button>
</div>

{activeTab === 'calendar' && (
  <CalendarBookingView
    facilityId={parseInt(selectedFacility.id)}
    facilityName={selectedFacility.name}
    onSlotSelect={(date, timeSlot) => {
      // Handle slot selection
    }}
    onBookingClick={(bookingId) => {
      // Handle booking click
    }}
  />
)}
```

## Using Individual Components

### CalendarBookingView Only

```typescript
import CalendarBookingView from '../components/booking/CalendarBookingView';

<CalendarBookingView
  facilityId={1}
  facilityName="Basketball Court A"
  initialView="dayGridMonth" // or "timeGridWeek" or "timeGridDay"
  onSlotSelect={(date) => console.log('Selected date:', date)}
  onBookingClick={(bookingId) => console.log('Clicked booking:', bookingId)}
  showLegend={true}
  enableSelection={true}
/>
```

### TimeSlotPicker Only

```typescript
import TimeSlotPicker from '../components/booking/TimeSlotPicker';

<TimeSlotPicker
  facilityId={1}
  selectedDate="2025-12-05"
  onSlotSelect={(timeSlot) => console.log('Selected slot:', timeSlot)}
  showAvailabilityCount={true}
/>
```

### BookingDetailModal Only

```typescript
import BookingDetailModal from '../components/booking/BookingDetailModal';

<BookingDetailModal
  bookingId={123}
  isOpen={isModalOpen}
  onClose={() => setIsModalOpen(false)}
  onBookingUpdated={() => {
    // Refresh calendar or booking list
  }}
  allowCancel={true}
/>
```

## Real-Time Updates

To add real-time updates (polling every 30 seconds):

```typescript
useEffect(() => {
  if (viewMode === 'calendar' && showBookingCalendar) {
    const interval = setInterval(() => {
      // Trigger calendar refresh
      // This can be done by re-rendering the CalendarIntegration component
      // or by passing a refresh prop
    }, 30000);

    return () => clearInterval(interval);
  }
}, [viewMode, showBookingCalendar]);
```

## Caching with React Query (Optional)

Install react-query:
```bash
npm install @tanstack/react-query
```

Wrap your app with QueryClientProvider:

```typescript
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* Your app */}
    </QueryClientProvider>
  );
}
```

Then update calendarService to use react-query hooks.

## Complete Example

See `CalendarIntegration.tsx` for a complete working example that combines:
- CalendarBookingView (main calendar)
- TimeSlotPicker (slot selection sidebar)
- BookingDetailModal (booking details popup)

## Styling

All components come with their own CSS files:
- `calendar.css` - Calendar styles
- `timeslot-picker.css` - Time slot picker styles
- `booking-modal.css` - Modal styles

These are already imported in the components.

## Testing

1. Select a facility from the grid
2. Switch to calendar view
3. Click on a date in the calendar
4. View available time slots in the sidebar
5. Click on an available slot to select it
6. Click on an existing booking to view details

## Troubleshooting

**Calendar not loading:**
- Check that FullCalendar packages are installed
- Verify API endpoints are configured correctly in `api.ts`
- Check browser console for errors

**Time slots not showing:**
- Ensure backend calendar endpoints are running
- Verify authentication token is valid
- Check network tab for API responses

**Styles not applying:**
- Verify CSS files are imported
- Check for conflicting styles
- Clear browser cache

## Next Steps

- Add optimistic updates for better UX
- Implement websocket for real-time sync
- Add booking conflict detection
- Create admin view with approval workflow
- Add export to iCal functionality
