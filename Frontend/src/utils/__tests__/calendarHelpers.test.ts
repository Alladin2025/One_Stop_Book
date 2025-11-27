import {
  formatDateYMD,
  formatTime12h,
  isSlotInPast,
  generateTimeSlots,
  getDayName,
  getShortDayName,
  formatDateDisplay,
  formatTimeSlotDisplay,
  parseTimeSlot,
  getSlotStatusColor,
  isToday,
  isPastDate,
  getSlotStatusColorRGBA,
  isValidDateFormat,
} from '../calendarHelpers';

describe('calendarHelpers', () => {
  describe('formatDateYMD', () => {
    it('should format date string correctly', () => {
      const result = formatDateYMD('2024-03-15T10:30:00');
      expect(result).toBe('2024-03-15');
    });

    it('should format Date object correctly', () => {
      const date = new Date('2024-03-15T10:30:00');
      const result = formatDateYMD(date);
      expect(result).toBe('2024-03-15');
    });

    it('should handle single-digit months and days with zero padding', () => {
      const result = formatDateYMD('2024-01-05T10:30:00');
      expect(result).toBe('2024-01-05');
    });
  });

  describe('formatTime12h', () => {
    it('should format morning time correctly', () => {
      expect(formatTime12h('09:30')).toBe('9:30 AM');
    });

    it('should format afternoon time correctly', () => {
      expect(formatTime12h('14:30')).toBe('2:30 PM');
    });

    it('should format midnight correctly', () => {
      expect(formatTime12h('00:00')).toBe('12:00 AM');
    });

    it('should format noon correctly', () => {
      expect(formatTime12h('12:00')).toBe('12:00 PM');
    });

    it('should handle time without leading zeros', () => {
      expect(formatTime12h('9:30')).toBe('9:30 AM');
    });
  });

  describe('formatTimeSlotDisplay', () => {
    it('should format time slot with AM/PM', () => {
      expect(formatTimeSlotDisplay('09:00 - 10:00')).toBe('9:00 AM - 10:00 AM');
    });

    it('should handle afternoon slots', () => {
      expect(formatTimeSlotDisplay('14:00 - 15:00')).toBe('2:00 PM - 3:00 PM');
    });
  });

  describe('parseTimeSlot', () => {
    it('should parse time slot into start and end', () => {
      const result = parseTimeSlot('09:00 - 10:00');
      expect(result).toEqual({ start: '09:00', end: '10:00' });
    });
  });

  describe('isSlotInPast', () => {
    beforeEach(() => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2024-03-15T14:00:00'));
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should return true for past date', () => {
      const result = isSlotInPast('2024-03-14', '10:00 - 11:00');
      expect(result).toBe(true);
    });

    it('should return true for past time on same date', () => {
      const result = isSlotInPast('2024-03-15', '10:00 - 11:00');
      expect(result).toBe(true);
    });

    it('should return false for future time on same date', () => {
      const result = isSlotInPast('2024-03-15', '16:00 - 17:00');
      expect(result).toBe(false);
    });

    it('should return false for future date', () => {
      const result = isSlotInPast('2024-03-16', '10:00 - 11:00');
      expect(result).toBe(false);
    });

    it('should handle current time correctly', () => {
      const result = isSlotInPast('2024-03-15', '14:00 - 15:00');
      expect(result).toBe(false);
    });
  });

  describe('generateTimeSlots', () => {
    it('should generate time slots with default 60-minute intervals', () => {
      const slots = generateTimeSlots('09:00', '11:00');
      expect(slots).toEqual(['09:00 - 10:00', '10:00 - 11:00']);
    });

    it('should generate time slots with 30-minute intervals', () => {
      const slots = generateTimeSlots('09:00', '11:00', 30);
      expect(slots).toEqual(['09:00 - 09:30', '09:30 - 10:00', '10:00 - 10:30', '10:30 - 11:00']);
    });

    it('should handle 15-minute intervals', () => {
      const slots = generateTimeSlots('09:00', '10:00', 15);
      expect(slots).toEqual(['09:00 - 09:15', '09:15 - 09:30', '09:30 - 09:45', '09:45 - 10:00']);
    });

    it('should return empty array when startTime >= endTime', () => {
      const slots = generateTimeSlots('11:00', '09:00');
      expect(slots).toEqual([]);
    });
  });

  describe('getDayName', () => {
    it('should return correct day name for date string', () => {
      expect(getDayName('2024-03-15')).toBe('Friday');
    });

    it('should return correct day name for Date object', () => {
      const date = new Date('2024-03-15');
      expect(getDayName(date)).toBe('Friday');
    });
  });

  describe('getShortDayName', () => {
    it('should return short day name', () => {
      expect(getShortDayName('2024-03-15')).toBe('Fri');
    });
  });

  describe('formatDateDisplay', () => {
    it('should format date for display', () => {
      const result = formatDateDisplay('2024-03-15');
      expect(result).toBe('Mar 15, 2024');
    });
  });

  describe('getSlotStatusColor', () => {
    it('should return green for available', () => {
      expect(getSlotStatusColor('available')).toBe('#10B981');
    });

    it('should return red for booked', () => {
      expect(getSlotStatusColor('booked')).toBe('#EF4444');
    });

    it('should return yellow for pending', () => {
      expect(getSlotStatusColor('pending')).toBe('#F59E0B');
    });

    it('should return blue for mine', () => {
      expect(getSlotStatusColor('mine')).toBe('#3B82F6');
    });

    it('should return gray for unknown status', () => {
      expect(getSlotStatusColor('unknown')).toBe('#9CA3AF');
    });
  });

  describe('getSlotStatusColorRGBA', () => {
    it('should return rgba color with default opacity', () => {
      const result = getSlotStatusColorRGBA('available');
      expect(result).toBe('rgba(16, 185, 129, 0.1)');
    });

    it('should use custom opacity', () => {
      const result = getSlotStatusColorRGBA('booked', 0.5);
      expect(result).toBe('rgba(239, 68, 68, 0.5)');
    });
  });

  describe('isToday', () => {
    it('should return true for today', () => {
      const today = new Date();
      expect(isToday(today)).toBe(true);
    });

    it('should return false for past date', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      expect(isToday(yesterday)).toBe(false);
    });
  });

  describe('isPastDate', () => {
    it('should return true for past date', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      expect(isPastDate(yesterday)).toBe(true);
    });

    it('should return false for today', () => {
      const today = new Date();
      expect(isPastDate(today)).toBe(false);
    });

    it('should return false for future date', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      expect(isPastDate(tomorrow)).toBe(false);
    });
  });

  describe('isValidDateFormat', () => {
    it('should validate correct date format', () => {
      expect(isValidDateFormat('2024-03-15')).toBe(true);
    });

    it('should reject invalid format', () => {
      expect(isValidDateFormat('03/15/2024')).toBe(false);
    });

    it('should reject invalid date', () => {
      expect(isValidDateFormat('2024-13-45')).toBe(false);
    });
  });
});
