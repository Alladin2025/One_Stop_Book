import React, { useState, useEffect, useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import calendarService, { CalendarBooking } from '../../services/calendarService';
import { getDateRangeForView, formatDateYMD } from '../../utils/calendarHelpers';
import CalendarLegend from './CalendarLegend';
import '../../styles/calendar.css';

interface Facility {
  open_time?: string;
  close_time?: string;
}

export interface CalendarBookingViewProps {
  facilityId: number;
  facilityName: string;
  facility?: Facility;
  initialView?: 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay';
  onSlotSelect?: (date: string, timeSlot?: string) => void;
  onBookingClick?: (bookingId: number) => void;
  showLegend?: boolean;
  enableSelection?: boolean;
}

const CalendarBookingView: React.FC<CalendarBookingViewProps> = ({
  facilityId,
  facilityName,
  facility,
  initialView = 'dayGridMonth',
  onSlotSelect,
  onBookingClick,
  showLegend = true,
  enableSelection = true,
}) => {
  const [bookings, setBookings] = useState<CalendarBooking[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [currentView, setCurrentView] = useState<string>(initialView);

  // Fetch bookings for the current date range
  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      // Determine view type for API
      let viewType: 'day' | 'week' | 'month' = 'month';
      if (currentView.includes('Week')) viewType = 'week';
      if (currentView.includes('Day')) viewType = 'day';

      // Get date range based on view
      const { startDate, endDate } = getDateRangeForView(currentDate, viewType);

      // Fetch bookings from API
      const response = await calendarService.getCalendarBookings(
        facilityId,
        startDate,
        endDate,
        viewType
      );

      if (response.success && response.data) {
        // Ensure bookings is always an array, even if API returns null
        const bookingsData = response.data.bookings || [];
        setBookings(bookingsData);
        
        // Convert to FullCalendar events
        const events = calendarService.convertToCalendarEvents(bookingsData);
        setCalendarEvents(events);
      } else {
        // On error, reset to empty arrays to prevent null issues
        setBookings([]);
        setCalendarEvents([]);
        setError(response.message || 'Failed to load bookings');
      }
    } catch (err) {
      console.error('Error fetching bookings:', err);
      // Reset to empty arrays to prevent null reference errors
      setBookings([]);
      setCalendarEvents([]);
      setError('Failed to load calendar data');
    } finally {
      setLoading(false);
    }
  }, [facilityId, currentDate, currentView]);

  // Initial fetch
  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Handle date click
  const handleDateClick = (arg: any) => {
    if (enableSelection && onSlotSelect) {
      onSlotSelect(formatDateYMD(arg.date));
    }
  };

  // Handle event click (booking click)
  const handleEventClick = (info: any) => {
    const bookingId = info.event.extendedProps.bookingId;
    if (onBookingClick && bookingId) {
      onBookingClick(bookingId);
    }
  };

  // Handle date set (when user navigates)
  const handleDatesSet = (dateInfo: any) => {
    setCurrentDate(dateInfo.view.currentStart);
    setCurrentView(dateInfo.view.type);
  };

  // Refresh calendar data
  const refresh = () => {
    fetchBookings();
  };

  return (
    <div className="calendar-booking-view">
      {/* Header */}
      <div className="calendar-header">
        <div className="calendar-title">
          <h2>{facilityName} - Booking Calendar</h2>
          <button 
            onClick={refresh} 
            className="refresh-btn"
            disabled={loading}
            title="Refresh calendar"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="18" 
              height="18" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
              className={loading ? 'spinning' : ''}
            >
              <polyline points="23 4 23 10 17 10"></polyline>
              <polyline points="1 20 1 14 7 14"></polyline>
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
            </svg>
          </button>
        </div>

        {showLegend && <CalendarLegend />}
      </div>

      {/* Error Message */}
      {error && (
        <div className="calendar-error">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="20" 
            height="20" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div className="calendar-loading">
          <div className="spinner"></div>
          <span>Loading calendar...</span>
        </div>
      )}

      {/* Calendar */}
      <div className="calendar-container">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView={initialView}
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          editable={false}
          selectable={enableSelection}
          selectMirror={true}
          dayMaxEvents={true}
          weekends={true}
          events={calendarEvents}
          dateClick={handleDateClick}
          eventClick={handleEventClick}
          datesSet={handleDatesSet}
          height="auto"
          themeSystem="standard"
          businessHours={{
            daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
            startTime: facility?.open_time || '09:00',
            endTime: facility?.close_time || '18:00',
          }}
          slotMinTime={facility?.open_time || '09:00'}
          slotMaxTime={facility?.close_time || '18:00'}
          slotDuration="01:00:00"
          slotLabelInterval="01:00"
          eventContent={(arg) => {
            const { status, isCurrentUser } = arg.event.extendedProps;
            return (
              <div className="fc-event-content-wrapper">
                <div className="fc-event-time">{arg.timeText}</div>
                <div className="fc-event-title">
                  {isCurrentUser ? '👤 My Booking' : '🔒 Booked'}
                </div>
                {status === 'Pending' && (
                  <div className="fc-event-badge">Pending</div>
                )}
              </div>
            );
          }}
        />
      </div>

      {/* Info */}
      <div className="calendar-info">
        <p className="text-sm text-gray-600">
          {enableSelection 
            ? 'Click on a date to view available time slots'
            : 'View bookings for ' + facilityName}
        </p>
      </div>
    </div>
  );
};

export default CalendarBookingView;
