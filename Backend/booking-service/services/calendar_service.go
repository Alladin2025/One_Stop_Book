package services

import (
	"booking-service/database"
	"booking-service/models"
	"fmt"
	"time"

	"gorm.io/gorm"
)

// CalendarService handles calendar-related business logic
type CalendarService struct {
	DB *gorm.DB
}

// NewCalendarService creates a new calendar service instance
func NewCalendarService() *CalendarService {
	return &CalendarService{
		DB: database.GetDB(),
	}
}

// CalendarBooking represents a booking for calendar display
type CalendarBooking struct {
	ID            uint   `json:"id"`
	Date          string `json:"date"`
	TimeSlot      string `json:"time_slot"`
	Status        string `json:"status"`
	UserName      string `json:"user_name,omitempty"`
	IsCurrentUser bool   `json:"is_current_user"`
}

// AvailableSlotDetail represents detailed information about a time slot
type AvailableSlotDetail struct {
	TimeSlot    string `json:"time_slot"`
	IsAvailable bool   `json:"is_available"`
	Status      string `json:"status"` // available, booked, pending
	BookingID   *uint  `json:"booking_id,omitempty"`
	BookedBy    string `json:"booked_by,omitempty"`
}

// BookingStatistics represents booking statistics for a time period
type BookingStatistics struct {
	TotalBookings     int      `json:"total_bookings"`
	ConfirmedBookings int      `json:"confirmed_bookings"`
	PendingBookings   int      `json:"pending_bookings"`
	CancelledBookings int      `json:"cancelled_bookings"`
	CompletedBookings int      `json:"completed_bookings"`
	PeakHours         []string `json:"peak_hours"`
	UtilizationRate   float64  `json:"utilization_rate"`
}

// SlotSummary represents summary information for available slots
type SlotSummary struct {
	TotalSlots     int `json:"total_slots"`
	AvailableCount int `json:"available_count"`
	BookedCount    int `json:"booked_count"`
	PendingCount   int `json:"pending_count"`
}

// GetBookingsForDateRange retrieves all bookings for a facility within a date range
func (s *CalendarService) GetBookingsForDateRange(
	facilityID uint,
	startDate, endDate time.Time,
	currentUserID uint,
) ([]CalendarBooking, error) {
	var bookings []models.Booking
	// Initialize as empty slice to ensure JSON returns [] instead of null
	calendarBookings := make([]CalendarBooking, 0)

	// Query bookings
	err := s.DB.
		Where("facility_id = ? AND date BETWEEN ? AND ? AND status IN (?, ?)",
			facilityID,
			startDate.Format("2006-01-02"),
			endDate.Format("2006-01-02"),
			models.StatusConfirmed,
			models.StatusPending).
		Order("date ASC, time_slot ASC").
		Find(&bookings).Error

	if err != nil {
		return calendarBookings, err
	}

	// Transform to calendar bookings
	for _, booking := range bookings {
		calendarBooking := CalendarBooking{
			ID:            booking.ID,
			Date:          booking.Date,
			TimeSlot:      booking.TimeSlot,
			Status:        string(booking.Status),
			UserName:      booking.UserName,
			IsCurrentUser: booking.UserID == currentUserID,
		}
		calendarBookings = append(calendarBookings, calendarBooking)
	}

	return calendarBookings, nil
}

// GetDetailedAvailableSlots returns detailed information about all time slots for a specific date
func (s *CalendarService) GetDetailedAvailableSlots(
	facilityID uint,
	date time.Time,
) ([]AvailableSlotDetail, map[string]interface{}, error) {
	// Predefined time slots (08:00 - 20:00, hourly)
	allSlots := []string{
		"08:00 - 09:00",
		"09:00 - 10:00",
		"10:00 - 11:00",
		"11:00 - 12:00",
		"12:00 - 13:00",
		"13:00 - 14:00",
		"14:00 - 15:00",
		"15:00 - 16:00",
		"16:00 - 17:00",
		"17:00 - 18:00",
		"18:00 - 19:00",
		"19:00 - 20:00",
	}

	// Get all bookings for this facility on this date
	var bookings []models.Booking
	dateStr := date.Format("2006-01-02")

	err := s.DB.
		Where("facility_id = ? AND date = ? AND status IN (?, ?)",
			facilityID, dateStr, models.StatusConfirmed, models.StatusPending).
		Find(&bookings).Error

	if err != nil {
		return nil, nil, err
	}

	// Debug logging
	fmt.Printf("[DEBUG] GetDetailedAvailableSlots - Facility: %d, Date: %s, Found bookings: %d\n", facilityID, dateStr, len(bookings))
	for i, booking := range bookings {
		fmt.Printf("[DEBUG] Booking %d: ID=%d, TimeSlot='%s', Status=%s\n", i, booking.ID, booking.TimeSlot, booking.Status)
	}

	// Create a map for quick lookup
	bookedSlotsMap := make(map[string]*models.Booking)
	for i := range bookings {
		bookedSlotsMap[bookings[i].TimeSlot] = &bookings[i]
		fmt.Printf("[DEBUG] Added to map: '%s' -> Booking ID %d\n", bookings[i].TimeSlot, bookings[i].ID)
	}

	// Build detailed slot information
	// Initialize as empty slice to ensure JSON returns [] instead of null
	slotDetails := make([]AvailableSlotDetail, 0)
	availableCount := 0
	bookedCount := 0
	pendingCount := 0

	for _, slot := range allSlots {
		detail := AvailableSlotDetail{
			TimeSlot:    slot,
			IsAvailable: true,
			Status:      "available",
		}

		if booking, exists := bookedSlotsMap[slot]; exists {
			detail.IsAvailable = false
			detail.BookingID = &booking.ID

			if booking.Status == models.StatusConfirmed {
				detail.Status = "booked"
				bookedCount++
			} else {
				detail.Status = "pending"
				pendingCount++
			}

			if booking.UserName != "" {
				detail.BookedBy = booking.UserName
			}
		} else {
			availableCount++
		}

		slotDetails = append(slotDetails, detail)
	}

	// Build summary
	summary := map[string]interface{}{
		"total_slots":     len(allSlots),
		"available_count": availableCount,
		"booked_count":    bookedCount,
		"pending_count":   pendingCount,
	}

	return slotDetails, summary, nil
}

// CalculateStatistics computes booking statistics for a facility and time period
func (s *CalendarService) CalculateStatistics(
	facilityID uint,
	startDate, endDate time.Time,
	period string,
) (*BookingStatistics, error) {
	var bookings []models.Booking

	// Build query
	query := s.DB.Where("facility_id = ?", facilityID)

	// Add date range if provided
	if !startDate.IsZero() && !endDate.IsZero() {
		query = query.Where("date BETWEEN ? AND ?",
			startDate.Format("2006-01-02"),
			endDate.Format("2006-01-02"))
	}

	// Execute query
	err := query.Find(&bookings).Error
	if err != nil {
		return nil, err
	}

	// Calculate statistics
	stats := &BookingStatistics{
		TotalBookings:     len(bookings),
		ConfirmedBookings: 0,
		PendingBookings:   0,
		CancelledBookings: 0,
		CompletedBookings: 0,
		PeakHours:         []string{},
		UtilizationRate:   0.0,
	}

	// Count by status
	slotCounts := make(map[string]int)
	for _, booking := range bookings {
		switch booking.Status {
		case models.StatusConfirmed:
			stats.ConfirmedBookings++
		case models.StatusPending:
			stats.PendingBookings++
		case models.StatusCancelled:
			stats.CancelledBookings++
		case models.StatusCompleted:
			stats.CompletedBookings++
		}

		// Count time slots for peak hours
		if booking.Status == models.StatusConfirmed || booking.Status == models.StatusPending {
			slotCounts[booking.TimeSlot]++
		}
	}

	// Find peak hours (top 3 most booked time slots)
	type slotCount struct {
		Slot  string
		Count int
	}
	var slots []slotCount
	for slot, count := range slotCounts {
		slots = append(slots, slotCount{Slot: slot, Count: count})
	}

	// Sort by count (simple bubble sort for small datasets)
	for i := 0; i < len(slots); i++ {
		for j := i + 1; j < len(slots); j++ {
			if slots[j].Count > slots[i].Count {
				slots[i], slots[j] = slots[j], slots[i]
			}
		}
	}

	// Get top 3
	maxPeaks := 3
	if len(slots) < maxPeaks {
		maxPeaks = len(slots)
	}
	for i := 0; i < maxPeaks; i++ {
		stats.PeakHours = append(stats.PeakHours, slots[i].Slot)
	}

	// Calculate utilization rate
	// Assuming 12 slots per day
	slotsPerDay := 12
	dateRange := int(endDate.Sub(startDate).Hours()/24) + 1
	if dateRange <= 0 {
		dateRange = 1
	}
	totalAvailableSlots := slotsPerDay * dateRange
	confirmedAndPending := stats.ConfirmedBookings + stats.PendingBookings

	if totalAvailableSlots > 0 {
		stats.UtilizationRate = float64(confirmedAndPending) / float64(totalAvailableSlots) * 100
	}

	return stats, nil
}
