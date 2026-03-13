import React, { useState } from 'react';
import CalendarBookingView from './CalendarBookingView';
import TimeSlotPicker from './TimeSlotPicker';
import BookingDetailModal from './BookingDetailModal';

interface Facility {
  id: string | number;
  name: string;
  open_time?: string;
  close_time?: string;
}

interface CalendarIntegrationProps {
  facilityId: number;
  facilityName: string;
  facility?: Facility;
  onSlotSelect: (date: string, timeSlot: string) => void;
  onBack: () => void;
}

const CalendarIntegration: React.FC<CalendarIntegrationProps> = ({
  facilityId,
  facilityName,
  facility,
  onSlotSelect,
  onBack,
}) => {
  const getMaxBookableDate = (): string => {
    const maxDate = new Date();
    maxDate.setHours(0, 0, 0, 0);
    maxDate.setDate(maxDate.getDate() + 7);
    return maxDate.toISOString().split('T')[0];
  };

  const maxBookableDate = getMaxBookableDate();
  
  const isDateBookable = (date: string | Date): boolean => {
    const checkDate = typeof date === 'string' ? new Date(date) : date;
    checkDate.setHours(0, 0, 0, 0);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const maxDate = new Date(today);
    maxDate.setDate(maxDate.getDate() + 7);
    
    return checkDate >= today && checkDate <= maxDate;
  };

  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  const [showTimeSlotPicker, setShowTimeSlotPicker] = useState<boolean>(false);
  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(null);
  const [showBookingModal, setShowBookingModal] = useState<boolean>(false);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [showDateLimitModal, setShowDateLimitModal] = useState<boolean>(false);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [manualDate, setManualDate] = useState<string>('');
  const [manualTime, setManualTime] = useState<string>('');
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
  const [bookingAlert, setBookingAlert] = useState<string>('');

  const showBookingAlert = (message: string) => {
    setBookingAlert(message);
  };

  // Generate time slots based on facility opening hours (2-hour intervals)
  const generateTimeSlots = (): string[] => {
    const openTime = facility?.open_time || '09:00';
    const closeTime = facility?.close_time || '18:00';
    
    const [openHour] = openTime.split(':').map(Number);
    const [closeHour] = closeTime.split(':').map(Number);
    
    const slots: string[] = [];
    for (let hour = openHour; hour < closeHour; hour += 2) {
      const startTime = `${String(hour).padStart(2, '0')}:00`;
      const endTime = `${String(hour + 2).padStart(2, '0')}:00`;
      slots.push(`${startTime} - ${endTime}`);
    }
    
    return slots;
  };

  // Initialize available slots and default time
  React.useEffect(() => {
    const slots = generateTimeSlots();
    setAvailableTimeSlots(slots);
    if (slots.length > 0 && !manualTime) {
      const firstSlot = slots[0].split(' - ')[0];
      setManualTime(firstSlot);
    }
  }, [facility]);

  // Handle date selection from calendar
  const handleDateSelect = (date: string) => {
    if (!isDateBookable(date)) {
      setShowDateLimitModal(true);
      return;
    }

    setSelectedDate(date);
    setShowTimeSlotPicker(true);
  };

  // Handle time slot selection - show confirmation
  const handleTimeSlotSelect = (timeSlot: string) => {
    setSelectedTimeSlot(timeSlot);
    setShowConfirmModal(true);
  };

  // Confirm booking
  const handleConfirmBooking = () => {
    setShowConfirmModal(false);
    onSlotSelect(selectedDate, selectedTimeSlot);
    // Refresh calendar and time slots
    setRefreshKey(prev => prev + 1);
    // Reset selections after booking
    setTimeout(() => {
      setSelectedTimeSlot('');
      setShowTimeSlotPicker(false);
      setSelectedDate('');
    }, 1000);
  };

  // Cancel booking confirmation
  const handleCancelConfirmation = () => {
    setShowConfirmModal(false);
    setSelectedTimeSlot('');
  };

  // Validate if time is within facility hours (for 2-hour slots)
  const isTimeInFacilityHours = (time: string): boolean => {
    const openTime = facility?.open_time || '09:00';
    const closeTime = facility?.close_time || '18:00';
    
    const [timeHour] = time.split(':').map(Number);
    const [openHour] = openTime.split(':').map(Number);
    const [closeHour] = closeTime.split(':').map(Number);
    
    // Check if start time and end time (start + 2 hours) are within facility hours
    return timeHour >= openHour && (timeHour + 2) <= closeHour;
  };

  // Handle manual booking form
  const handleManualBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualDate || !manualTime) {
      alert('Please select both date and time');
      return;
    }
    
    // Validate date is not in the past
    const selectedDateObj = new Date(manualDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDateObj < today) {
      alert('Cannot book for a past date');
      return;
    }

    const maxDate = new Date(today);
    maxDate.setDate(maxDate.getDate() + 7);
    if (selectedDateObj > maxDate) {
      setShowDateLimitModal(true);
      return;
    }
    
    // Validate time is within facility hours
    if (!isTimeInFacilityHours(manualTime)) {
      const openTime = facility?.open_time || '09:00';
      const closeTime = facility?.close_time || '18:00';
      alert(`Please select a time between ${openTime} and ${closeTime}`);
      return;
    }
    
    // Calculate time slot in format "HH:MM - HH:MM" (2-hour slot)
    const [hours, minutes] = manualTime.split(':');
    const startHour = Number.parseInt(hours, 10);
    const endHour = startHour + 2;
    const timeSlot = `${manualTime} - ${String(endHour).padStart(2, '0')}:${minutes}`;
    
    setBookingAlert('');
    setSelectedDate(manualDate);
    setSelectedTimeSlot(timeSlot);
    setShowConfirmModal(true);
  };

  // Handle booking click
  const handleBookingClick = (bookingId: number) => {
    setSelectedBookingId(bookingId);
    setShowBookingModal(true);
  };

  // Close booking modal
  const closeBookingModal = () => {
    setShowBookingModal(false);
    setSelectedBookingId(null);
  };

  return (
    <div className="calendar-integration-wrapper">
      {/* Back Button */}
      <div className="mb-6">
        <button
          onClick={onBack}
          className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="16" 
            height="16" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2"
            className="mr-2"
          >
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          Back to Grounds
        </button>
      </div>

      {/* Booking Window Info Banner */}
      <div className="mb-4 rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-blue-800 flex items-start gap-3">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="mt-0.5 flex-shrink-0"
        >
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="16" x2="12" y2="12"></line>
          <line x1="12" y1="8" x2="12.01" y2="8"></line>
        </svg>
        <div>
          <p className="text-sm font-semibold mb-1">7-Day Booking Window</p>
          <p className="text-sm">You can only book grounds for the next 7 days. Dates beyond this period are not available.</p>
        </div>
      </div>

      {/* Date Limit Modal */}
      {showDateLimitModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            {/* Background overlay */}
            <div
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              onClick={() => setShowDateLimitModal(false)}
            ></div>

            {/* Modal positioning */}
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>

            {/* Modal content */}
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-sm sm:w-full sm:p-6">
              <div>
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                  <svg
                    className="h-6 w-6 text-red-600"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <div className="mt-3 text-center sm:mt-5">
                  <h3 className="text-lg leading-6 font-semibold text-gray-900">
                    Booking Window Limit
                  </h3>
                  <div className="mt-3">
                    <p className="text-sm text-gray-600">
                      You have to book within the next 7 days. Dates beyond this period are not available for booking.
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-5 sm:mt-6">
                <button
                  type="button"
                  onClick={() => setShowDateLimitModal(false)}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-semibold text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:text-sm"
                >
                  Understood
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Calendar */}
        <div className="lg:col-span-2">
          <CalendarBookingView
            key={`calendar-${refreshKey}`}
            facilityId={facilityId}
            facilityName={facilityName}
            facility={facility}
            onSlotSelect={handleDateSelect}
            onBookingClick={handleBookingClick}
            showLegend={true}
            enableSelection={true}
          />
        </div>

        {/* Time Slot Picker & Manual Booking Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          {showTimeSlotPicker && selectedDate ? (
            <div className="space-y-4">
              <TimeSlotPicker
                key={`timeslot-${selectedDate}-${refreshKey}`}
                facilityId={facilityId}
                facility={facility}
                selectedDate={selectedDate}
                onSlotSelect={handleTimeSlotSelect}
                selectedSlot={selectedTimeSlot}
                showAvailabilityCount={true}
              />
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="text-center py-8">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="64"
                  height="64"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="mx-auto mb-4 text-gray-400"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Select a Date
                </h3>
                <p className="text-sm text-gray-600">
                  Click on a date in the calendar to view available time slots
                </p>
              </div>
            </div>
          )}

          {/* Manual Booking Form */}
          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg shadow-md p-6 border-2 border-indigo-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-2 text-indigo-600">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
              Book Manually
            </h3>
            <form onSubmit={handleManualBooking} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Date
                </label>
                <input
                  type="date"
                  value={manualDate}
                  onChange={(e) => setManualDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  max={maxBookableDate}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                  required
                />
                <p className="text-xs text-gray-600 mt-2">
                  Booking allowed up to 7 days from today.
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Time (2-Hour Slot)
                </label>
                <input
                  type="time"
                  value={manualTime}
                  onChange={(e) => setManualTime(e.target.value)}
                  min={facility?.open_time || '09:00'}
                  max={(() => {
                    const closeTime = facility?.close_time || '18:00';
                    const [hour] = closeTime.split(':').map(Number);
                    return `${String(hour - 2).padStart(2, '0')}:00`;
                  })()}
                  step="7200"
                  className="block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                  required
                />
                <p className="text-xs text-gray-600 mt-2">
                  Facility Hours: {facility?.open_time || '09:00'} - {facility?.close_time || '18:00'} | 
                  Example: 9:00 AM - 11:00 AM
                </p>
              </div>
              <button
                type="submit"
                className="w-full px-4 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              >
                Book This Time
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Booking Detail Modal */}
      {selectedBookingId && (
        <BookingDetailModal
          bookingId={selectedBookingId}
          isOpen={showBookingModal}
          onClose={closeBookingModal}
          allowCancel={true}
        />
      )}

      {/* Booking Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            {/* Background overlay */}
            <div 
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              onClick={handleCancelConfirmation}
            ></div>

            {/* Modal positioning */}
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>

            {/* Modal content */}
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
              <div className="sm:flex sm:items-start">
                <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-indigo-100 sm:mx-0 sm:h-10 sm:w-10">
                  <svg
                    className="h-6 w-6 text-indigo-600"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Confirm Booking
                  </h3>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500 mb-3">
                      You are about to book the following time slot:
                    </p>
                    <div className="bg-gray-50 rounded-md p-4 space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Facility:</span>
                        <span className="text-gray-900">{facilityName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Date:</span>
                        <span className="text-gray-900">{new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">Time:</span>
                        <span className="text-gray-900">{selectedTimeSlot}</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 mt-3">
                      Your booking will be submitted for admin approval.
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={handleConfirmBooking}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Confirm Booking
                </button>
                <button
                  type="button"
                  onClick={handleCancelConfirmation}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:w-auto sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarIntegration;
