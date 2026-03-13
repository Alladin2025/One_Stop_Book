package handlers

import (
	"booking-service/services"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/ground-booking/shared/utils"
)

// CalendarHandler handles calendar-related HTTP requests
type CalendarHandler struct {
	CalendarService *services.CalendarService
	FacilityService *services.FacilityService
}

// NewCalendarHandler creates a new calendar handler
func NewCalendarHandler(facilityService *services.FacilityService) *CalendarHandler {
	return &CalendarHandler{
		CalendarService: services.NewCalendarService(),
		FacilityService: facilityService,
	}
}

// GetCalendarBookings retrieves bookings for calendar display
// GET /api/bookings/calendar?facility_id=1&start_date=2025-12-01&end_date=2025-12-31&view_type=month
func (h *CalendarHandler) GetCalendarBookings(c *gin.Context) {
	// Parse query parameters
	facilityIDStr := c.Query("facility_id")
	startDateStr := c.Query("start_date")
	endDateStr := c.Query("end_date")
	viewType := c.DefaultQuery("view_type", "month")

	// Validate required parameters
	if facilityIDStr == "" || startDateStr == "" || endDateStr == "" {
		utils.ErrorResponse(c, http.StatusBadRequest, "facility_id, start_date, and end_date are required")
		return
	}

	// Parse facility ID
	facilityID, err := strconv.ParseUint(facilityIDStr, 10, 32)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid facility_id")
		return
	}

	// Parse dates
	startDate, err := time.Parse("2006-01-02", startDateStr)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid start_date format. Use YYYY-MM-DD")
		return
	}

	endDate, err := time.Parse("2006-01-02", endDateStr)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid end_date format. Use YYYY-MM-DD")
		return
	}

	// Validate date range (max 90 days)
	if endDate.Sub(startDate).Hours()/24 > 90 {
		utils.ErrorResponse(c, http.StatusBadRequest, "Date range cannot exceed 90 days")
		return
	}

	// Get current user ID from context
	userID, exists := c.Get("user_id")
	if !exists {
		utils.ErrorResponse(c, http.StatusUnauthorized, "User not authenticated")
		return
	}

	currentUserID := userID.(uint)

	// Get bookings from service
	bookings, err := h.CalendarService.GetBookingsForDateRange(
		uint(facilityID),
		startDate,
		endDate,
		currentUserID,
	)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to retrieve calendar bookings")
		return
	}

	// Ensure bookings is never nil (should be empty array)
	if bookings == nil {
		bookings = make([]services.CalendarBooking, 0)
	}

	// Get facility details (optional - for additional context)
	facility, err := h.FacilityService.GetFacilityByID(uint(facilityID))
	facilityName := "Unknown Facility"
	if err == nil && facility != nil {
		facilityName = facility.Name
	}

	// Build response
	utils.SuccessResponse(c, http.StatusOK, "Calendar bookings retrieved successfully", gin.H{
		"facility_id":   facilityID,
		"facility_name": facilityName,
		"start_date":    startDateStr,
		"end_date":      endDateStr,
		"view_type":     viewType,
		"bookings":      bookings,
	})
}

// GetEnhancedAvailableSlots retrieves detailed slot availability information
// GET /api/bookings/available-slots-detailed?facility_id=1&date=2025-12-05
func (h *CalendarHandler) GetEnhancedAvailableSlots(c *gin.Context) {
	// Parse query parameters
	facilityIDStr := c.Query("facility_id")
	dateStr := c.Query("date")

	// Validate required parameters
	if facilityIDStr == "" || dateStr == "" {
		utils.ErrorResponse(c, http.StatusBadRequest, "facility_id and date are required")
		return
	}

	// Parse facility ID
	facilityID, err := strconv.ParseUint(facilityIDStr, 10, 32)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid facility_id")
		return
	}

	// Parse date
	date, err := time.Parse("2006-01-02", dateStr)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid date format. Use YYYY-MM-DD")
		return
	}

	// Validate date is not in the past
	today := time.Now().Truncate(24 * time.Hour)
	if date.Before(today) {
		utils.ErrorResponse(c, http.StatusBadRequest, "Cannot query past dates")
		return
	}

	maxDate := today.AddDate(0, 0, 7)
	if date.After(maxDate) {
		utils.ErrorResponse(c, http.StatusBadRequest, "Date must be within the next 7 days")
		return
	}

	// Get detailed slot information
	slots, summary, err := h.CalendarService.GetDetailedAvailableSlots(uint(facilityID), date)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to retrieve available slots")
		return
	}

	// Ensure slots is never nil (should be empty array)
	if slots == nil {
		slots = make([]services.AvailableSlotDetail, 0)
	}

	// Ensure summary is never nil
	if summary == nil {
		summary = map[string]interface{}{
			"total_slots":     0,
			"available_count": 0,
			"booked_count":    0,
			"pending_count":   0,
		}
	}

	// Get facility details for operating hours
	facility, err := h.FacilityService.GetFacilityByID(uint(facilityID))
	facilityHours := gin.H{
		"open_time":  "08:00",
		"close_time": "20:00",
	}
	if err == nil && facility != nil {
		facilityHours = gin.H{
			"open_time":  facility.OpenTime,
			"close_time": facility.CloseTime,
		}
	}

	// Build response
	utils.SuccessResponse(c, http.StatusOK, "Available slots retrieved successfully", gin.H{
		"facility_id":    facilityID,
		"date":           dateStr,
		"facility_hours": facilityHours,
		"slots":          slots,
		"summary":        summary,
	})
}

// GetBookingStatistics retrieves booking statistics
// GET /api/bookings/statistics?facility_id=1&start_date=2025-12-01&end_date=2025-12-31&period=month
func (h *CalendarHandler) GetBookingStatistics(c *gin.Context) {
	// Parse query parameters
	facilityIDStr := c.Query("facility_id")
	startDateStr := c.Query("start_date")
	endDateStr := c.Query("end_date")
	period := c.DefaultQuery("period", "month")

	// Facility ID is required
	if facilityIDStr == "" {
		utils.ErrorResponse(c, http.StatusBadRequest, "facility_id is required")
		return
	}

	// Parse facility ID
	facilityID, err := strconv.ParseUint(facilityIDStr, 10, 32)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid facility_id")
		return
	}

	// Parse dates (optional)
	var startDate, endDate time.Time
	if startDateStr != "" {
		startDate, err = time.Parse("2006-01-02", startDateStr)
		if err != nil {
			utils.ErrorResponse(c, http.StatusBadRequest, "Invalid start_date format. Use YYYY-MM-DD")
			return
		}
	} else {
		// Default to current month
		now := time.Now()
		startDate = time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, now.Location())
	}

	if endDateStr != "" {
		endDate, err = time.Parse("2006-01-02", endDateStr)
		if err != nil {
			utils.ErrorResponse(c, http.StatusBadRequest, "Invalid end_date format. Use YYYY-MM-DD")
			return
		}
	} else {
		// Default to end of current month
		now := time.Now()
		endDate = time.Date(now.Year(), now.Month()+1, 0, 23, 59, 59, 0, now.Location())
	}

	// Get statistics
	stats, err := h.CalendarService.CalculateStatistics(
		uint(facilityID),
		startDate,
		endDate,
		period,
	)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to calculate statistics")
		return
	}

	// Build response
	utils.SuccessResponse(c, http.StatusOK, "Statistics retrieved successfully", stats)
}
