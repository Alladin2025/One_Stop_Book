/**
 * Calendar Helper Utilities
 * Functions for date formatting, time slot parsing, and color mapping
 */

import { format, addDays, addWeeks, addMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from 'date-fns';

/**
 * Get color for slot status
 * @param status - Slot status (available|booked|pending|mine)
 * @returns Hex color code
 */
export const getSlotStatusColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'available':
      return '#10B981'; // green
    case 'booked':
      return '#EF4444'; // red
    case 'pending':
      return '#F59E0B'; // yellow
    case 'mine':
      return '#3B82F6'; // blue
    default:
      return '#9CA3AF'; // gray
  }
};

/**
 * Get background color with opacity for slot status
 * @param status - Slot status
 * @param opacity - Opacity value (0-1)
 * @returns RGBA color string
 */
export const getSlotStatusColorRGBA = (status: string, opacity: number = 0.1): string => {
  const colors: { [key: string]: string } = {
    available: `rgba(16, 185, 129, ${opacity})`, // green
    booked: `rgba(239, 68, 68, ${opacity})`, // red
    pending: `rgba(245, 158, 11, ${opacity})`, // yellow
    mine: `rgba(59, 130, 246, ${opacity})`, // blue
  };
  return colors[status.toLowerCase()] || `rgba(156, 163, 175, ${opacity})`; // gray
};

/**
 * Format date to YYYY-MM-DD
 * @param date - Date object or string
 * @returns Formatted date string
 */
export const formatDateYMD = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'yyyy-MM-dd');
};

/**
 * Format date for display (e.g., "Dec 5, 2025")
 * @param date - Date object or string
 * @returns Formatted date string
 */
export const formatDateDisplay = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'MMM d, yyyy');
};

/**
 * Format time from 24h to 12h format
 * @param time - Time string (HH:MM)
 * @returns Formatted time (h:mm AM/PM)
 */
export const formatTime12h = (time: string): string => {
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
};

/**
 * Format time slot for display
 * @param timeSlot - Time slot string (HH:MM - HH:MM)
 * @returns Formatted time slot
 */
export const formatTimeSlotDisplay = (timeSlot: string): string => {
  const [start, end] = timeSlot.split(' - ');
  return `${formatTime12h(start)} - ${formatTime12h(end)}`;
};

/**
 * Parse time slot to get start and end times
 * @param timeSlot - Time slot string (HH:MM - HH:MM)
 * @returns Object with start and end times
 */
export const parseTimeSlot = (timeSlot: string): { start: string; end: string } => {
  const [start, end] = timeSlot.split(' - ');
  return { start, end };
};

/**
 * Check if a time slot is in the past
 * @param date - Date string (YYYY-MM-DD)
 * @param timeSlot - Time slot string (HH:MM - HH:MM)
 * @returns True if slot is in the past
 */
export const isSlotInPast = (date: string, timeSlot: string): boolean => {
  const { start } = parseTimeSlot(timeSlot);
  const slotDateTime = new Date(`${date}T${start}:00`);
  return slotDateTime < new Date();
};

/**
 * Get date range for calendar view
 * @param date - Reference date
 * @param viewType - View type (day|week|month)
 * @returns Object with start and end dates
 */
export const getDateRangeForView = (
  date: Date,
  viewType: 'day' | 'week' | 'month'
): { startDate: string; endDate: string } => {
  let start: Date;
  let end: Date;

  switch (viewType) {
    case 'day':
      start = date;
      end = date;
      break;
    case 'week':
      start = startOfWeek(date);
      end = endOfWeek(date);
      break;
    case 'month':
      start = startOfMonth(date);
      end = endOfMonth(date);
      break;
    default:
      start = date;
      end = date;
  }

  return {
    startDate: formatDateYMD(start),
    endDate: formatDateYMD(end),
  };
};

/**
 * Get next date based on view type
 * @param date - Current date
 * @param viewType - View type (day|week|month)
 * @returns Next date
 */
export const getNextDate = (date: Date, viewType: 'day' | 'week' | 'month'): Date => {
  switch (viewType) {
    case 'day':
      return addDays(date, 1);
    case 'week':
      return addWeeks(date, 1);
    case 'month':
      return addMonths(date, 1);
    default:
      return date;
  }
};

/**
 * Get previous date based on view type
 * @param date - Current date
 * @param viewType - View type (day|week|month)
 * @returns Previous date
 */
export const getPrevDate = (date: Date, viewType: 'day' | 'week' | 'month'): Date => {
  switch (viewType) {
    case 'day':
      return addDays(date, -1);
    case 'week':
      return addWeeks(date, -1);
    case 'month':
      return addMonths(date, -1);
    default:
      return date;
  }
};

/**
 * Validate date format (YYYY-MM-DD)
 * @param dateString - Date string to validate
 * @returns True if valid
 */
export const isValidDateFormat = (dateString: string): boolean => {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;

  const date = new Date(dateString);
  return !isNaN(date.getTime());
};

/**
 * Get booking count by date from bookings array
 * @param bookings - Array of bookings
 * @returns Map of date to booking count
 */
export const getBookingCountByDate = (bookings: any[]): Map<string, number> => {
  const countMap = new Map<string, number>();
  
  bookings.forEach((booking) => {
    const date = booking.date;
    countMap.set(date, (countMap.get(date) || 0) + 1);
  });

  return countMap;
};

/**
 * Filter bookings by date
 * @param bookings - Array of bookings
 * @param date - Date string (YYYY-MM-DD)
 * @returns Filtered bookings
 */
export const filterBookingsByDate = (bookings: any[], date: string): any[] => {
  return bookings.filter((booking) => booking.date === date);
};

/**
 * Check if date is today
 * @param date - Date string or Date object
 * @returns True if date is today
 */
export const isToday = (date: Date | string): boolean => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();
  return formatDateYMD(dateObj) === formatDateYMD(today);
};

/**
 * Check if date is in the past
 * @param date - Date string or Date object
 * @returns True if date is in the past
 */
export const isPastDate = (date: Date | string): boolean => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  dateObj.setHours(0, 0, 0, 0);
  return dateObj < today;
};

/**
 * Get day name from date
 * @param date - Date string or Date object
 * @returns Day name (e.g., "Monday")
 */
export const getDayName = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'EEEE');
};

/**
 * Get short day name from date
 * @param date - Date string or Date object
 * @returns Short day name (e.g., "Mon")
 */
export const getShortDayName = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'EEE');
};

/**
 * Generate time slots array
 * @param startTime - Start time (HH:MM)
 * @param endTime - End time (HH:MM)
 * @param slotDuration - Duration in minutes
 * @returns Array of time slot strings
 */
export const generateTimeSlots = (
  startTime: string = '08:00',
  endTime: string = '20:00',
  slotDuration: number = 60
): string[] => {
  const slots: string[] = [];
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);

  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;

  for (let min = startMinutes; min < endMinutes; min += slotDuration) {
    const slotStartHour = Math.floor(min / 60);
    const slotStartMin = min % 60;
    const slotEndMin = min + slotDuration;
    const slotEndHour = Math.floor(slotEndMin / 60);
    const slotEndMinute = slotEndMin % 60;

    const startStr = `${String(slotStartHour).padStart(2, '0')}:${String(slotStartMin).padStart(2, '0')}`;
    const endStr = `${String(slotEndHour).padStart(2, '0')}:${String(slotEndMinute).padStart(2, '0')}`;

    slots.push(`${startStr} - ${endStr}`);
  }

  return slots;
};
