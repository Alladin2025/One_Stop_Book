package handlers

import (
	"booking-service/database"
	"booking-service/models"
	"booking-service/services"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/ground-booking/shared/utils"
)

type BookingHandler struct {
	FacilityService *services.FacilityService
	UserService     *services.UserService
	EmailService    *services.EmailService
}

type CreateBookingRequest struct {
	FacilityID uint   `json:"facility_id" binding:"required"`
	Date       string `json:"date" binding:"required"`
	TimeSlot   string `json:"time_slot" binding:"required"`
	Notes      string `json:"notes"`
}

type UpdateBookingRequest struct {
	Date     string `json:"date"`
	TimeSlot string `json:"time_slot"`
	Notes    string `json:"notes"`
}

type UpdateStatusRequest struct {
	Status string `json:"status" binding:"required"`
}

const maxBookingAdvanceDays = 7

func isDateWithinBookingWindow(dateStr string) (bool, error) {
	bookingDate, err := time.Parse("2006-01-02", dateStr)
	if err != nil {
		return false, err
	}

	now := time.Now()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	maxDate := today.AddDate(0, 0, maxBookingAdvanceDays)

	if bookingDate.Before(today) || bookingDate.After(maxDate) {
		return false, nil
	}

	return true, nil
}

// CreateBooking creates a new booking
func (h *BookingHandler) CreateBooking(c *gin.Context) {
	var req CreateBookingRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	// Get user ID from context
	userID, exists := c.Get("user_id")
	if !exists {
		utils.ErrorResponse(c, http.StatusUnauthorized, "User not authenticated")
		return
	}

	// Get user role - CRITICAL: Prevent admin from creating bookings
	role, roleExists := c.Get("role")
	if roleExists && (role == "admin" || role == "staff") {
		utils.ErrorResponse(c, http.StatusForbidden, "Administrators cannot create bookings. Only regular users can book facilities.")
		return
	}

	// Get user details - try context first (for tests), then Auth Service
	var userName, userEmail string
	if name, exists := c.Get("user_name"); exists {
		userName = name.(string)
	}
	if email, exists := c.Get("email"); exists {
		userEmail = email.(string)
	}

	// If not in context, fetch from Auth Service
	if userName == "" || userEmail == "" {
		authToken := c.GetHeader("Authorization")
		user, err := h.UserService.GetUserByID(userID.(uint), authToken)
		if err != nil {
			utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch user details: "+err.Error())
			return
		}
		userName = user.Name
		userEmail = user.Email
	}

	// Get facility details - try context first (for tests), then Facility Service
	var facilityName string
	var facilityAvailable bool = true

	if fname, exists := c.Get("facility_name"); exists {
		facilityName = fname.(string)
		if avail, ok := c.Get("facility_available"); ok {
			facilityAvailable = avail.(bool)
		}
	} else {
		// Fetch from Facility Service
		facility, err := h.FacilityService.GetFacilityByID(req.FacilityID)
		if err != nil {
			utils.ErrorResponse(c, http.StatusNotFound, "Facility not found: "+err.Error())
			return
		}
		facilityName = facility.Name
		facilityAvailable = facility.IsAvailable
	}

	if !facilityAvailable {
		utils.ErrorResponse(c, http.StatusBadRequest, "Facility is not available")
		return
	}

	withinWindow, err := isDateWithinBookingWindow(req.Date)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid date format. Use YYYY-MM-DD")
		return
	}

	if !withinWindow {
		utils.ErrorResponse(c, http.StatusBadRequest, "Booking date must be within the next 7 days")
		return
	}

	// Create booking
	booking := models.Booking{
		UserID:       userID.(uint),
		UserName:     userName,
		UserEmail:    userEmail,
		FacilityID:   req.FacilityID,
		FacilityName: facilityName,
		Date:         req.Date,
		TimeSlot:     req.TimeSlot,
		Status:       models.StatusPending,
		Notes:        req.Notes,
	}

	// Check for conflicts
	hasConflict, err := booking.HasConflict(database.GetDB())
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to check booking conflicts: "+err.Error())
		return
	}

	if hasConflict {
		utils.ErrorResponse(c, http.StatusConflict, "Time slot is already booked")
		return
	}

	if err := database.GetDB().Create(&booking).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to create booking: "+err.Error())
		return
	}

	// Send email notifications (async, don't block on errors)
	if h.EmailService != nil {
		if err := h.EmailService.SendBookingCreated(&booking); err != nil {
			// Log error but don't fail the booking
			// Error is already logged in the email service
		}
		if err := h.EmailService.SendAdminNewBooking(&booking); err != nil {
			// Log error but don't fail the booking
		}
	}

	utils.SuccessResponse(c, http.StatusCreated, "Booking created successfully", booking.ToResponse())
}

// GetAllBookings returns all bookings (with filters)
func (h *BookingHandler) GetAllBookings(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		utils.ErrorResponse(c, http.StatusUnauthorized, "User not authenticated")
		return
	}

	role, _ := c.Get("role")
	query := database.GetDB()

	// Non-admin users can only see their own bookings
	if role != "admin" && role != "staff" {
		query = query.Where("user_id = ?", userID)
	}

	// Filter by status
	if status := c.Query("status"); status != "" {
		query = query.Where("status = ?", status)
	}

	// Filter by facility
	if facilityID := c.Query("facility_id"); facilityID != "" {
		query = query.Where("facility_id = ?", facilityID)
	}

	// Filter by date
	if date := c.Query("date"); date != "" {
		query = query.Where("date = ?", date)
	}

	var bookings []models.Booking
	if err := query.Order("date DESC, created_at DESC").Find(&bookings).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch bookings")
		return
	}

	var responses []models.BookingResponse
	for _, booking := range bookings {
		responses = append(responses, booking.ToResponse())
	}

	utils.SuccessResponse(c, http.StatusOK, "Bookings retrieved", responses)
}

// GetBooking returns a specific booking
func (h *BookingHandler) GetBooking(c *gin.Context) {
	bookingID := c.Param("id")
	userID, exists := c.Get("user_id")
	if !exists {
		utils.ErrorResponse(c, http.StatusUnauthorized, "User not authenticated")
		return
	}

	role, _ := c.Get("role")

	var booking models.Booking
	query := database.GetDB()

	// Non-admin users can only see their own bookings
	if role != "admin" && role != "staff" {
		query = query.Where("user_id = ?", userID)
	}

	if err := query.First(&booking, bookingID).Error; err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "Booking not found")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Booking retrieved", booking.ToResponse())
}

// UpdateBooking updates a booking
func (h *BookingHandler) UpdateBooking(c *gin.Context) {
	bookingID := c.Param("id")
	userID, exists := c.Get("user_id")
	if !exists {
		utils.ErrorResponse(c, http.StatusUnauthorized, "User not authenticated")
		return
	}

	var req UpdateBookingRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	var booking models.Booking
	if err := database.GetDB().Where("user_id = ?", userID).First(&booking, bookingID).Error; err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "Booking not found")
		return
	}

	// Can only update pending bookings
	if booking.Status != models.StatusPending {
		utils.ErrorResponse(c, http.StatusBadRequest, "Can only update pending bookings")
		return
	}

	// Update fields
	if req.Date != "" {
		withinWindow, err := isDateWithinBookingWindow(req.Date)
		if err != nil {
			utils.ErrorResponse(c, http.StatusBadRequest, "Invalid date format. Use YYYY-MM-DD")
			return
		}

		if !withinWindow {
			utils.ErrorResponse(c, http.StatusBadRequest, "Booking date must be within the next 7 days")
			return
		}

		booking.Date = req.Date
	}
	if req.TimeSlot != "" {
		booking.TimeSlot = req.TimeSlot
	}
	if req.Notes != "" {
		booking.Notes = req.Notes
	}

	if err := database.GetDB().Save(&booking).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to update booking")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Booking updated successfully", booking.ToResponse())
}

// UpdateBookingStatus updates booking status (admin/staff only)
func (h *BookingHandler) UpdateBookingStatus(c *gin.Context) {
	bookingID := c.Param("id")

	var req UpdateStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	var booking models.Booking
	if err := database.GetDB().First(&booking, bookingID).Error; err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "Booking not found")
		return
	}

	booking.Status = models.BookingStatus(req.Status)

	if err := database.GetDB().Save(&booking).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to update booking status")
		return
	}

	// Send email notifications based on status change
	if h.EmailService != nil {
		switch booking.Status {
		case models.StatusConfirmed:
			if err := h.EmailService.SendBookingConfirmed(&booking); err != nil {
				// Error already logged
			}
		case models.StatusCompleted:
			if err := h.EmailService.SendBookingCompleted(&booking); err != nil {
				// Error already logged
			}
		}
	}

	utils.SuccessResponse(c, http.StatusOK, "Booking status updated successfully", booking.ToResponse())
}

// CancelBooking cancels a booking
func (h *BookingHandler) CancelBooking(c *gin.Context) {
	bookingID := c.Param("id")
	userID, exists := c.Get("user_id")
	if !exists {
		utils.ErrorResponse(c, http.StatusUnauthorized, "User not authenticated")
		return
	}

	role, _ := c.Get("role")

	var booking models.Booking
	query := database.GetDB()

	// Non-admin users can only cancel their own bookings
	if role != "admin" && role != "staff" {
		query = query.Where("user_id = ?", userID)
	}

	if err := query.First(&booking, bookingID).Error; err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "Booking not found")
		return
	}

	// Can't cancel already cancelled or completed bookings
	if booking.Status == models.StatusCancelled {
		utils.ErrorResponse(c, http.StatusBadRequest, "Booking is already cancelled")
		return
	}
	if booking.Status == models.StatusCompleted {
		utils.ErrorResponse(c, http.StatusBadRequest, "Cannot cancel completed bookings")
		return
	}

	booking.Status = models.StatusCancelled

	if err := database.GetDB().Save(&booking).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to cancel booking")
		return
	}

	// Send cancellation email notification
	if h.EmailService != nil {
		if err := h.EmailService.SendBookingCancelled(&booking, "Booking cancelled by user"); err != nil {
			// Error already logged
		}
	}

	utils.SuccessResponse(c, http.StatusOK, "Booking cancelled successfully", booking.ToResponse())
}

// GetUserHistory returns booking history for current user
func (h *BookingHandler) GetUserHistory(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		utils.ErrorResponse(c, http.StatusUnauthorized, "User not authenticated")
		return
	}

	// Parse query parameters
	limit := 50
	if limitStr := c.Query("limit"); limitStr != "" {
		if l, err := strconv.Atoi(limitStr); err == nil {
			limit = l
		}
	}

	var bookings []models.Booking
	if err := database.GetDB().
		Where("user_id = ?", userID).
		Order("date DESC, created_at DESC").
		Limit(limit).
		Find(&bookings).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch booking history")
		return
	}

	var responses []models.BookingResponse
	for _, booking := range bookings {
		responses = append(responses, booking.ToResponse())
	}

	utils.SuccessResponse(c, http.StatusOK, "Booking history retrieved", responses)
}

// GetAvailableSlots checks available time slots for a facility on a specific date
func (h *BookingHandler) GetAvailableSlots(c *gin.Context) {
	facilityID := c.Query("facility_id")
	date := c.Query("date")

	if facilityID == "" || date == "" {
		utils.ErrorResponse(c, http.StatusBadRequest, "facility_id and date are required")
		return
	}

	// Get all bookings for this facility on this date
	var bookings []models.Booking
	if err := database.GetDB().
		Where("facility_id = ? AND date = ? AND status IN (?, ?)",
			facilityID, date, models.StatusConfirmed, models.StatusPending).
		Find(&bookings).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to check availability")
		return
	}

	// Collect booked time slots
	bookedSlots := make([]string, 0)
	for _, booking := range bookings {
		bookedSlots = append(bookedSlots, booking.TimeSlot)
	}

	// Predefined time slots (you can also fetch from facility service)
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

	// Filter out booked slots
	availableSlots := make([]string, 0)
	for _, slot := range allSlots {
		isBooked := false
		for _, bookedSlot := range bookedSlots {
			if slot == bookedSlot {
				isBooked = true
				break
			}
		}
		if !isBooked {
			availableSlots = append(availableSlots, slot)
		}
	}

	utils.SuccessResponse(c, http.StatusOK, "Available slots retrieved", gin.H{
		"facility_id":     facilityID,
		"date":            date,
		"available_slots": availableSlots,
		"booked_slots":    bookedSlots,
	})
}
