import React, { useState, useEffect } from 'react';
import calendarService, { AvailableSlotDetail } from '../../services/calendarService';
import { formatTimeSlotDisplay, formatDateDisplay, isSlotInPast } from '../../utils/calendarHelpers';
import '../../styles/timeslot-picker.css';

interface Facility {
  open_time?: string;
  close_time?: string;
}

export interface TimeSlotPickerProps {
  facilityId: number;
  selectedDate: string;
  facility?: Facility;
  onSlotSelect: (timeSlot: string) => void;
  selectedSlot?: string;
  showAvailabilityCount?: boolean;
}

const TimeSlotPicker: React.FC<TimeSlotPickerProps> = ({
  facilityId,
  selectedDate,
  facility,
  onSlotSelect,
  selectedSlot,
  showAvailabilityCount = true,
}) => {
  const [slots, setSlots] = useState<AvailableSlotDetail[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [summary, setSummary] = useState<any>(null);
  const [filterAvailable, setFilterAvailable] = useState<boolean>(false);
  const [useLocalSlots, setUseLocalSlots] = useState<boolean>(false);

  // Generate local time slots based on facility hours
  const generateLocalSlots = (): AvailableSlotDetail[] => {
    const openTime = facility?.open_time || '09:00';
    const closeTime = facility?.close_time || '18:00';
    
    const [openHour] = openTime.split(':').map(Number);
    const [closeHour] = closeTime.split(':').map(Number);
    
    const localSlots: AvailableSlotDetail[] = [];
    
    for (let hour = openHour; hour < closeHour; hour++) {
      const startTime = `${String(hour).padStart(2, '0')}:00`;
      const endTime = `${String(hour + 1).padStart(2, '0')}:00`;
      const timeSlot = `${startTime} - ${endTime}`;
      
      // Check if slot is in the past
      const isPast = isSlotInPast(selectedDate, timeSlot);
      
      localSlots.push({
        time_slot: timeSlot,
        is_available: !isPast,
        status: isPast ? 'booked' : 'available'
      });
    }
    
    return localSlots;
  };

  // Fetch available slots
  useEffect(() => {
    const fetchSlots = async () => {
      setLoading(true);
      setError('');
      setUseLocalSlots(false);

      try {
        const response = await calendarService.getDetailedAvailableSlots(
          facilityId,
          selectedDate
        );

        if (response.success && response.data) {
          setSlots(response.data.slots);
          setSummary(response.data.summary);
        } else {
          // Fallback to local slots on API error
          console.log('API failed, using local slot generation');
          const localSlots = generateLocalSlots();
          setSlots(localSlots);
          setUseLocalSlots(true);
          setError('');
        }
      } catch (err) {
        // Fallback to local slots on network error
        console.error('Error fetching slots, using local generation:', err);
        const localSlots = generateLocalSlots();
        setSlots(localSlots);
        setUseLocalSlots(true);
        setError('');
      } finally {
        setLoading(false);
      }
    };

    if (facilityId && selectedDate) {
      fetchSlots();
    }
  }, [facilityId, selectedDate]);

  // Filter slots based on availability filter
  // ALWAYS hide booked slots - only show available or past slots to user
  const filteredSlots = filterAvailable
    ? slots.filter((slot) => slot.is_available)
    : slots.filter((slot) => slot.is_available || isSlotInPast(selectedDate, slot.time_slot));

  // Handle slot click
  const handleSlotClick = (slot: AvailableSlotDetail) => {
    const isPast = isSlotInPast(selectedDate, slot.time_slot);
    
    if (!slot.is_available) {
      // Show feedback for unavailable slot
      alert('This time slot is not available. Please select an available slot.');
      return;
    }
    
    if (isPast) {
      alert('This time slot is in the past. Please select a future time slot.');
      return;
    }
    
    // Proceed with selection
    onSlotSelect(slot.time_slot);
  };

  // Get slot class name based on status
  const getSlotClassName = (slot: AvailableSlotDetail): string => {
    const isPast = isSlotInPast(selectedDate, slot.time_slot);
    const isSelected = selectedSlot === slot.time_slot;

    let className = 'time-slot-card';

    if (isSelected) {
      className += ' selected';
    } else if (isPast) {
      className += ' past';
    } else if (slot.is_available) {
      className += ' available';
    } else if (slot.status === 'pending') {
      className += ' pending';
    } else {
      className += ' booked';
    }

    return className;
  };

  // Get status icon
  const getStatusIcon = (slot: AvailableSlotDetail): string => {
    if (isSlotInPast(selectedDate, slot.time_slot)) return '⏰';
    if (slot.is_available) return '✓';
    if (slot.status === 'pending') return '⏳';
    return '🔒';
  };

  return (
    <div className="time-slot-picker">
      {/* Header */}
      <div className="picker-header">
        <div>
          <h3 className="picker-title">Select Time Slot</h3>
          <p className="picker-date">{formatDateDisplay(selectedDate)}</p>
        </div>

        {showAvailabilityCount && summary && (
          <div className="availability-summary">
            <span className="summary-item available-count">
              {summary.available_count} Available
            </span>
            <span className="summary-item booked-count">
              {summary.booked_count} Booked
            </span>
            {summary.pending_count > 0 && (
              <span className="summary-item pending-count">
                {summary.pending_count} Pending
              </span>
            )}
          </div>
        )}
      </div>

      {/* Filter Toggle */}
      <div className="picker-filter">
        <label className="filter-checkbox">
          <input
            type="checkbox"
            checked={filterAvailable}
            onChange={(e) => setFilterAvailable(e.target.checked)}
          />
          <span>Show available slots only</span>
        </label>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="picker-loading">
          <div className="spinner-small"></div>
          <span>Loading time slots...</span>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="picker-error">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <div>
            <span className="font-medium">{error}</span>
            <p className="text-xs mt-1 text-gray-600">
              You can still book using the manual form below
            </p>
          </div>
        </div>
      )}

      {/* Time Slots Grid */}
      {!loading && !error && (
        <>
          {filteredSlots.length === 0 ? (
            <div className="picker-empty">
              <p>No time slots available for this date.</p>
            </div>
          ) : (
            <div className="time-slots-grid">
              {filteredSlots.map((slot) => {
                const isPast = isSlotInPast(selectedDate, slot.time_slot);
                const isClickable = slot.is_available && !isPast;

                return (
                  <div
                    key={slot.time_slot}
                    className={getSlotClassName(slot)}
                    onClick={() => isClickable && handleSlotClick(slot)}
                    style={{ cursor: isClickable ? 'pointer' : 'not-allowed' }}
                  >
                    <div className="slot-icon">{getStatusIcon(slot)}</div>
                    <div className="slot-time">{formatTimeSlotDisplay(slot.time_slot)}</div>
                    <div className="slot-status">
                      {isPast ? (
                        'Past'
                      ) : slot.is_available ? (
                        'Available'
                      ) : slot.status === 'pending' ? (
                        'Pending'
                      ) : (
                        <>Booked{slot.booked_by && <> by {slot.booked_by}</>}</>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Info */}
      <div className="picker-info">
        <p>Click on an available time slot to select it for booking.</p>
      </div>
    </div>
  );
};

export default TimeSlotPicker;
