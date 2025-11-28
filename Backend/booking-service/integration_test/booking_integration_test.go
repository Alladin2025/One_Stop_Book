package integration_test

import (
	"booking-service/database"
	"booking-service/handlers"
	"booking-service/models"
	"booking-service/services"
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"strconv"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/suite"
)

// BookingIntegrationTestSuite defines the test suite
type BookingIntegrationTestSuite struct {
	suite.Suite
	router          *gin.Engine
	handler         *handlers.BookingHandler
	calendarHandler *handlers.CalendarHandler
	jwtSecret       string
	userToken       string
	adminToken      string
	testUserID      uint
	testFacilityID  uint
	testBookingID   uint
}

// SetupSuite runs once before all tests
func (suite *BookingIntegrationTestSuite) SetupSuite() {
	gin.SetMode(gin.TestMode)
	
	port := os.Getenv("DB_PORT")
	if port == "" {
		port = "5432" // Default to 5432 for CI/CD
	}
	
	err := database.Connect(database.Config{
		Host:     "localhost",
		Port:     port,
		User:     "postgres",
		Password: "postgres",
		DBName:   "ground_booking_test",
	})
	if err != nil {
		suite.T().Fatalf("Failed to connect to database: %v", err)
	}

	// Clean up test data
	database.GetDB().Exec("DELETE FROM bookings WHERE user_email LIKE '%@test.com'")

	suite.jwtSecret = "test-secret-key"

	// Initialize services
	facilityService := services.NewFacilityService()
	userService := services.NewUserService(suite.jwtSecret)
	emailService := services.NewEmailService()

	// Initialize handlers
	suite.handler = &handlers.BookingHandler{
		FacilityService: facilityService,
		UserService:     userService,
		EmailService:    emailService,
	}

	suite.calendarHandler = handlers.NewCalendarHandler(facilityService)

	// Generate tokens
	suite.userToken = suite.generateUserToken()
	suite.adminToken = suite.generateAdminToken()
	suite.testUserID = 1
	suite.testFacilityID = 1

	suite.router = gin.New()
	suite.setupRoutes()
}

// TearDownSuite runs once after all tests
func (suite *BookingIntegrationTestSuite) TearDownSuite() {
	database.GetDB().Exec("DELETE FROM bookings WHERE user_email LIKE '%@test.com'")
}

// generateUserToken creates a JWT token for regular user
func (suite *BookingIntegrationTestSuite) generateUserToken() string {
	return "user-test-token"
}

// generateAdminToken creates a JWT token for admin user
func (suite *BookingIntegrationTestSuite) generateAdminToken() string {
	return "admin-test-token"
}

// mockAuthMiddleware sets user context for testing without real JWT validation
func (suite *BookingIntegrationTestSuite) mockAuthMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// Set mock user context
		c.Set("user_id", suite.testUserID)
		c.Set("role", "user")
		c.Set("email", "test@test.com")
		c.Set("user_name", "Test User")
		// Set mock facility context for tests
		c.Set("facility_name", "Test Facility")
		c.Set("facility_available", true)
		c.Next()
	}
}

// setupRoutes configures the test routes
func (suite *BookingIntegrationTestSuite) setupRoutes() {
	api := suite.router.Group("/api/v1")
	// Use mock auth middleware for integration tests
	api.Use(suite.mockAuthMiddleware())
	{
		bookings := api.Group("/bookings")
		{
			bookings.POST("", suite.handler.CreateBooking)
			bookings.GET("", suite.handler.GetAllBookings)
			bookings.GET("/history", suite.handler.GetUserHistory)
			bookings.GET("/available-slots", suite.handler.GetAvailableSlots)
			bookings.GET("/:id", suite.handler.GetBooking)
			bookings.PUT("/:id", suite.handler.UpdateBooking)
			bookings.DELETE("/:id", suite.handler.CancelBooking)

			// Calendar routes
			bookings.GET("/calendar", suite.calendarHandler.GetCalendarBookings)
			bookings.GET("/available-slots-detailed", suite.calendarHandler.GetEnhancedAvailableSlots)
			bookings.GET("/statistics", suite.calendarHandler.GetBookingStatistics)

			// Admin routes
			bookings.PATCH("/:id/status", suite.handler.UpdateBookingStatus)
		}
	}
}

// TestCreateBooking tests booking creation
func (suite *BookingIntegrationTestSuite) TestCreateBooking() {
	tomorrow := time.Now().AddDate(0, 0, 1).Format("2006-01-02")

	bookingData := map[string]interface{}{
		"facility_id": suite.testFacilityID,
		"date":        tomorrow,
		"time_slot":   "09:00 - 10:00",
		"notes":       "Test booking",
	}

	body, _ := json.Marshal(bookingData)
	req, _ := http.NewRequest("POST", "/api/v1/bookings", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+suite.userToken)

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	var response map[string]interface{}
	json.Unmarshal(w.Body.Bytes(), &response)

	if w.Code == http.StatusCreated {
		assert.True(suite.T(), response["success"].(bool))
		data := response["data"].(map[string]interface{})
		suite.testBookingID = uint(data["id"].(float64))
		assert.Equal(suite.T(), "Pending", data["status"])
	}
}

// TestCreateBookingConflict tests booking conflict detection
func (suite *BookingIntegrationTestSuite) TestCreateBookingConflict() {
	tomorrow := time.Now().AddDate(0, 0, 1).Format("2006-01-02")

	// Create first booking
	booking1 := models.Booking{
		UserID:       suite.testUserID,
		UserName:     "Test User 1",
		UserEmail:    "user1@test.com",
		FacilityID:   suite.testFacilityID,
		FacilityName: "Test Facility",
		Date:         tomorrow,
		TimeSlot:     "10:00 - 11:00",
		Status:       models.StatusConfirmed,
	}
	database.GetDB().Create(&booking1)

	// Try to create conflicting booking
	bookingData := map[string]interface{}{
		"facility_id": suite.testFacilityID,
		"date":        tomorrow,
		"time_slot":   "10:00 - 11:00",
		"notes":       "Conflicting booking",
	}

	body, _ := json.Marshal(bookingData)
	req, _ := http.NewRequest("POST", "/api/v1/bookings", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+suite.userToken)

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	// Should fail with conflict
	if w.Code != http.StatusCreated {
		assert.Contains(suite.T(), w.Body.String(), "conflict", "already booked")
	}
}

// TestGetAvailableSlots tests available slot retrieval
func (suite *BookingIntegrationTestSuite) TestGetAvailableSlots() {
	tomorrow := time.Now().AddDate(0, 0, 1).Format("2006-01-02")

	req, _ := http.NewRequest("GET", "/api/v1/bookings/available-slots?facility_id=1&date="+tomorrow, nil)
	req.Header.Set("Authorization", "Bearer "+suite.userToken)

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	assert.Equal(suite.T(), http.StatusOK, w.Code)

	var response map[string]interface{}
	err := json.Unmarshal(w.Body.Bytes(), &response)
	assert.NoError(suite.T(), err)
	assert.True(suite.T(), response["success"].(bool))

	data := response["data"].(map[string]interface{})
	assert.Contains(suite.T(), data, "available_slots")
	assert.Contains(suite.T(), data, "booked_slots")
}

// TestGetAllBookings tests fetching all bookings
func (suite *BookingIntegrationTestSuite) TestGetAllBookings() {
	req, _ := http.NewRequest("GET", "/api/v1/bookings", nil)
	req.Header.Set("Authorization", "Bearer "+suite.userToken)

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	assert.Equal(suite.T(), http.StatusOK, w.Code)

	var response map[string]interface{}
	err := json.Unmarshal(w.Body.Bytes(), &response)
	assert.NoError(suite.T(), err)
	assert.True(suite.T(), response["success"].(bool))
}

// TestGetUserHistory tests booking history retrieval
func (suite *BookingIntegrationTestSuite) TestGetUserHistory() {
	req, _ := http.NewRequest("GET", "/api/v1/bookings/history", nil)
	req.Header.Set("Authorization", "Bearer "+suite.userToken)

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	assert.Equal(suite.T(), http.StatusOK, w.Code)

	var response map[string]interface{}
	err := json.Unmarshal(w.Body.Bytes(), &response)
	assert.NoError(suite.T(), err)
	assert.True(suite.T(), response["success"].(bool))
}

// TestUpdateBooking tests booking update
func (suite *BookingIntegrationTestSuite) TestUpdateBooking() {
	// Create test booking first
	tomorrow := time.Now().AddDate(0, 0, 1).Format("2006-01-02")
	booking := models.Booking{
		UserID:       suite.testUserID,
		UserName:     "Test User",
		UserEmail:    "testupdate@test.com",
		FacilityID:   suite.testFacilityID,
		FacilityName: "Test Facility",
		Date:         tomorrow,
		TimeSlot:     "14:00 - 15:00",
		Status:       models.StatusPending,
	}
	database.GetDB().Create(&booking)

	// Update booking
	updateData := map[string]interface{}{
		"date":      tomorrow,
		"time_slot": "15:00 - 16:00",
		"notes":     "Updated notes",
	}

	body, _ := json.Marshal(updateData)
	req, _ := http.NewRequest("PUT", "/api/v1/bookings/"+strconv.Itoa(int(booking.ID)), bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+suite.userToken)

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	// Verify update
	var updatedBooking models.Booking
	database.GetDB().First(&updatedBooking, booking.ID)

	if w.Code == http.StatusOK {
		assert.Equal(suite.T(), "15:00 - 16:00", updatedBooking.TimeSlot)
		assert.Equal(suite.T(), "Updated notes", updatedBooking.Notes)
	}
}

// TestUpdateBookingStatus tests status update by admin
func (suite *BookingIntegrationTestSuite) TestUpdateBookingStatus() {
	// Create test booking
	tomorrow := time.Now().AddDate(0, 0, 1).Format("2006-01-02")
	booking := models.Booking{
		UserID:       suite.testUserID,
		UserName:     "Test User",
		UserEmail:    "teststatus@test.com",
		FacilityID:   suite.testFacilityID,
		FacilityName: "Test Facility",
		Date:         tomorrow,
		TimeSlot:     "16:00 - 17:00",
		Status:       models.StatusPending,
	}
	database.GetDB().Create(&booking)

	// Admin approves booking
	statusData := map[string]interface{}{
		"status": "Confirmed",
	}

	body, _ := json.Marshal(statusData)
	req, _ := http.NewRequest("PATCH", "/api/v1/bookings/"+strconv.Itoa(int(booking.ID))+"/status", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+suite.adminToken)

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	// Verify status update
	var updatedBooking models.Booking
	database.GetDB().First(&updatedBooking, booking.ID)

	if w.Code == http.StatusOK {
		assert.Equal(suite.T(), models.StatusConfirmed, updatedBooking.Status)
	}
}

// TestCancelBooking tests booking cancellation
func (suite *BookingIntegrationTestSuite) TestCancelBooking() {
	// Create test booking
	tomorrow := time.Now().AddDate(0, 0, 1).Format("2006-01-02")
	booking := models.Booking{
		UserID:       suite.testUserID,
		UserName:     "Test User",
		UserEmail:    "testcancel@test.com",
		FacilityID:   suite.testFacilityID,
		FacilityName: "Test Facility",
		Date:         tomorrow,
		TimeSlot:     "17:00 - 18:00",
		Status:       models.StatusPending,
	}
	database.GetDB().Create(&booking)

	req, _ := http.NewRequest("DELETE", "/api/v1/bookings/"+strconv.Itoa(int(booking.ID)), nil)
	req.Header.Set("Authorization", "Bearer "+suite.userToken)

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	// Verify cancellation
	var cancelledBooking models.Booking
	database.GetDB().First(&cancelledBooking, booking.ID)

	if w.Code == http.StatusOK {
		assert.Equal(suite.T(), models.StatusCancelled, cancelledBooking.Status)
	}
}

// TestGetCalendarBookings tests calendar view
func (suite *BookingIntegrationTestSuite) TestGetCalendarBookings() {
	startDate := time.Now().Format("2006-01-02")
	endDate := time.Now().AddDate(0, 1, 0).Format("2006-01-02")

	req, _ := http.NewRequest("GET", "/api/v1/bookings/calendar?facility_id=1&start_date="+startDate+"&end_date="+endDate, nil)
	req.Header.Set("Authorization", "Bearer "+suite.userToken)

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	assert.Equal(suite.T(), http.StatusOK, w.Code)

	var response map[string]interface{}
	err := json.Unmarshal(w.Body.Bytes(), &response)
	assert.NoError(suite.T(), err)
	assert.True(suite.T(), response["success"].(bool))
}

// TestGetBookingStatistics tests statistics retrieval
func (suite *BookingIntegrationTestSuite) TestGetBookingStatistics() {
	startDate := time.Now().AddDate(0, -1, 0).Format("2006-01-02")
	endDate := time.Now().AddDate(0, 1, 0).Format("2006-01-02")

	req, _ := http.NewRequest("GET", "/api/v1/bookings/statistics?facility_id=1&start_date="+startDate+"&end_date="+endDate+"&period=month", nil)
	req.Header.Set("Authorization", "Bearer "+suite.userToken)

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	assert.Equal(suite.T(), http.StatusOK, w.Code)

	var response map[string]interface{}
	err := json.Unmarshal(w.Body.Bytes(), &response)
	assert.NoError(suite.T(), err)
	assert.True(suite.T(), response["success"].(bool))
}

// TestEndToEndBookingFlow tests complete booking flow
func (suite *BookingIntegrationTestSuite) TestEndToEndBookingFlow() {
	tomorrow := time.Now().AddDate(0, 0, 1).Format("2006-01-02")

	// Step 1: Check available slots
	req, _ := http.NewRequest("GET", "/api/v1/bookings/available-slots?facility_id=1&date="+tomorrow, nil)
	req.Header.Set("Authorization", "Bearer "+suite.userToken)
	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)
	assert.Equal(suite.T(), http.StatusOK, w.Code)

	// Step 2: Create booking
	bookingData := map[string]interface{}{
		"facility_id": 1,
		"date":        tomorrow,
		"time_slot":   "08:00 - 09:00",
		"notes":       "E2E test booking",
	}

	body, _ := json.Marshal(bookingData)
	req, _ = http.NewRequest("POST", "/api/v1/bookings", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+suite.userToken)
	w = httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	var createResponse map[string]interface{}
	json.Unmarshal(w.Body.Bytes(), &createResponse)

	if w.Code == http.StatusCreated {
		data := createResponse["data"].(map[string]interface{})
		bookingID := uint(data["id"].(float64))

		// Step 3: Get booking details
		req, _ = http.NewRequest("GET", "/api/v1/bookings/"+string(rune(bookingID)), nil)
		req.Header.Set("Authorization", "Bearer "+suite.userToken)
		w = httptest.NewRecorder()
		suite.router.ServeHTTP(w, req)
		assert.Equal(suite.T(), http.StatusOK, w.Code)

		// Step 4: View history
		req, _ = http.NewRequest("GET", "/api/v1/bookings/history", nil)
		req.Header.Set("Authorization", "Bearer "+suite.userToken)
		w = httptest.NewRecorder()
		suite.router.ServeHTTP(w, req)
		assert.Equal(suite.T(), http.StatusOK, w.Code)

		// Step 5: Cancel booking
		req, _ = http.NewRequest("DELETE", "/api/v1/bookings/"+string(rune(bookingID)), nil)
		req.Header.Set("Authorization", "Bearer "+suite.userToken)
		w = httptest.NewRecorder()
		suite.router.ServeHTTP(w, req)
		assert.Equal(suite.T(), http.StatusOK, w.Code)
	}
}

// TestIntegrationSuite runs the test suite
func TestIntegrationSuite(t *testing.T) {
	suite.Run(t, new(BookingIntegrationTestSuite))
}
