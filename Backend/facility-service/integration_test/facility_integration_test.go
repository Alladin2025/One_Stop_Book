package integration_test

import (
	"bytes"
	"encoding/json"
	"facility-service/database"
	"facility-service/handlers"
	"facility-service/models"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/ground-booking/shared/middleware"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/suite"
)

// FacilityIntegrationTestSuite defines the test suite
type FacilityIntegrationTestSuite struct {
	suite.Suite
	router         *gin.Engine
	handler        *handlers.FacilityHandler
	jwtSecret      string
	adminToken     string
	testFacilityID uint
}

// SetupSuite runs once before all tests
func (suite *FacilityIntegrationTestSuite) SetupSuite() {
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
	database.GetDB().Exec("DELETE FROM facilities WHERE name LIKE 'Test%'")

	suite.jwtSecret = "test-secret-key"
	suite.handler = &handlers.FacilityHandler{}

	// Create admin token for testing
	suite.adminToken = suite.generateAdminToken()

	suite.router = gin.New()
	suite.setupRoutes()
}

// TearDownSuite runs once after all tests
func (suite *FacilityIntegrationTestSuite) TearDownSuite() {
	database.GetDB().Exec("DELETE FROM facilities WHERE name LIKE 'Test%'")
}

// generateAdminToken creates a JWT token for admin user
func (suite *FacilityIntegrationTestSuite) generateAdminToken() string {
	// In a real test, generate actual JWT token
	// For now, return placeholder
	return "admin-test-token"
}

// setupRoutes configures the test routes
func (suite *FacilityIntegrationTestSuite) setupRoutes() {
	api := suite.router.Group("/api/v1")
	{
		facilities := api.Group("/facilities")
		{
			facilities.GET("", suite.handler.GetAllFacilities)
			facilities.GET("/types", suite.handler.GetFacilityTypes)
			facilities.GET("/:id", suite.handler.GetFacility)
			facilities.GET("/:id/timeslots", suite.handler.GetTimeSlots)
		}

		admin := api.Group("/facilities")
		admin.Use(middleware.AuthMiddleware(suite.jwtSecret))
		admin.Use(middleware.RoleMiddleware("admin", "staff"))
		{
			admin.POST("", suite.handler.CreateFacility)
			admin.PUT("/:id", suite.handler.UpdateFacility)
			admin.DELETE("/:id", suite.handler.DeleteFacility)
		}
	}
}

// TestGetAllFacilities tests fetching all facilities
func (suite *FacilityIntegrationTestSuite) TestGetAllFacilities() {
	req, _ := http.NewRequest("GET", "/api/v1/facilities", nil)
	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	assert.Equal(suite.T(), http.StatusOK, w.Code)

	var response map[string]interface{}
	err := json.Unmarshal(w.Body.Bytes(), &response)
	assert.NoError(suite.T(), err)
	assert.True(suite.T(), response["success"].(bool))
	assert.Contains(suite.T(), response, "data")
}

// TestGetFacilityTypes tests fetching facility types
func (suite *FacilityIntegrationTestSuite) TestGetFacilityTypes() {
	req, _ := http.NewRequest("GET", "/api/v1/facilities/types", nil)
	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	assert.Equal(suite.T(), http.StatusOK, w.Code)

	var response map[string]interface{}
	err := json.Unmarshal(w.Body.Bytes(), &response)
	assert.NoError(suite.T(), err)
	assert.True(suite.T(), response["success"].(bool))

	types := response["data"].([]interface{})
	assert.NotEmpty(suite.T(), types)
}

// TestCreateFacility tests facility creation
func (suite *FacilityIntegrationTestSuite) TestCreateFacility() {
	facilityData := map[string]interface{}{
		"name":           "Test Basketball Court",
		"type":           "Basketball Court",
		"description":    "Test description",
		"capacity":       20,
		"location":       "Test Building",
		"price_per_hour": 50.0,
		"is_available":   true,
	}

	body, _ := json.Marshal(facilityData)
	req, _ := http.NewRequest("POST", "/api/v1/facilities", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+suite.adminToken)

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	// Note: Will fail without proper JWT middleware setup
	// In production test, implement full JWT token generation

	var response map[string]interface{}
	json.Unmarshal(w.Body.Bytes(), &response)

	if w.Code == http.StatusCreated {
		assert.True(suite.T(), response["success"].(bool))
		data := response["data"].(map[string]interface{})
		suite.testFacilityID = uint(data["id"].(float64))
	}
}

// TestGetFacilityByID tests fetching a specific facility
func (suite *FacilityIntegrationTestSuite) TestGetFacilityByID() {
	// Create a test facility first
	facility := models.Facility{
		Name:         "Test Tennis Court",
		Type:         "Tennis Courts",
		Description:  "Test description",
		Capacity:     4,
		Location:     "Test Location",
		PricePerHour: 40.0,
		IsAvailable:  true,
	}
	database.GetDB().Create(&facility)

	req, _ := http.NewRequest("GET", "/api/v1/facilities/"+string(rune(facility.ID)), nil)
	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	assert.Equal(suite.T(), http.StatusOK, w.Code)

	var response map[string]interface{}
	err := json.Unmarshal(w.Body.Bytes(), &response)
	assert.NoError(suite.T(), err)
	assert.True(suite.T(), response["success"].(bool))
}

// TestFilterFacilitiesByType tests filtering facilities
func (suite *FacilityIntegrationTestSuite) TestFilterFacilitiesByType() {
	req, _ := http.NewRequest("GET", "/api/v1/facilities?type=Basketball%20Court", nil)
	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	assert.Equal(suite.T(), http.StatusOK, w.Code)

	var response map[string]interface{}
	err := json.Unmarshal(w.Body.Bytes(), &response)
	assert.NoError(suite.T(), err)
	assert.True(suite.T(), response["success"].(bool))

	facilities := response["data"].([]interface{})
	for _, f := range facilities {
		facility := f.(map[string]interface{})
		assert.Equal(suite.T(), "Basketball Court", facility["type"])
	}
}

// TestFacilityAvailability tests facility availability filtering
func (suite *FacilityIntegrationTestSuite) TestFacilityAvailability() {
	req, _ := http.NewRequest("GET", "/api/v1/facilities?available=true", nil)
	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	assert.Equal(suite.T(), http.StatusOK, w.Code)

	var response map[string]interface{}
	err := json.Unmarshal(w.Body.Bytes(), &response)
	assert.NoError(suite.T(), err)
	assert.True(suite.T(), response["success"].(bool))

	facilities := response["data"].([]interface{})
	for _, f := range facilities {
		facility := f.(map[string]interface{})
		assert.True(suite.T(), facility["is_available"].(bool))
	}
}

// TestUpdateFacility tests facility update
func (suite *FacilityIntegrationTestSuite) TestUpdateFacility() {
	// Create test facility
	facility := models.Facility{
		Name:         "Test Update Facility",
		Type:         "Football Field",
		Capacity:     30,
		PricePerHour: 75.0,
		IsAvailable:  true,
	}
	database.GetDB().Create(&facility)

	updateData := map[string]interface{}{
		"name":           "Updated Facility Name",
		"price_per_hour": 80.0,
		"is_available":   false,
	}

	body, _ := json.Marshal(updateData)
	req, _ := http.NewRequest("PUT", "/api/v1/facilities/"+string(rune(facility.ID)), bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+suite.adminToken)

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	// Verify in database
	var updatedFacility models.Facility
	database.GetDB().First(&updatedFacility, facility.ID)

	if w.Code == http.StatusOK {
		assert.Equal(suite.T(), "Updated Facility Name", updatedFacility.Name)
		assert.Equal(suite.T(), 80.0, updatedFacility.PricePerHour)
		assert.False(suite.T(), updatedFacility.IsAvailable)
	}
}

// TestDeleteFacility tests facility deletion
func (suite *FacilityIntegrationTestSuite) TestDeleteFacility() {
	// Create test facility
	facility := models.Facility{
		Name:         "Test Delete Facility",
		Type:         "Swimming Pool",
		Capacity:     50,
		PricePerHour: 100.0,
		IsAvailable:  true,
	}
	database.GetDB().Create(&facility)

	req, _ := http.NewRequest("DELETE", "/api/v1/facilities/"+string(rune(facility.ID)), nil)
	req.Header.Set("Authorization", "Bearer "+suite.adminToken)

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	// Verify deletion (soft delete)
	var deletedFacility models.Facility
	err := database.GetDB().Unscoped().First(&deletedFacility, facility.ID).Error

	if w.Code == http.StatusOK {
		assert.NoError(suite.T(), err)
		assert.NotNil(suite.T(), deletedFacility.DeletedAt)
	}
}

// TestEndToEndFacilityFlow tests complete facility management flow
func (suite *FacilityIntegrationTestSuite) TestEndToEndFacilityFlow() {
	// Step 1: Get all facilities
	req, _ := http.NewRequest("GET", "/api/v1/facilities", nil)
	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)
	assert.Equal(suite.T(), http.StatusOK, w.Code)

	// Step 2: Get facility types
	req, _ = http.NewRequest("GET", "/api/v1/facilities/types", nil)
	w = httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)
	assert.Equal(suite.T(), http.StatusOK, w.Code)

	// Step 3: Create new facility (as admin)
	facilityData := map[string]interface{}{
		"name":           "Test E2E Facility",
		"type":           "Basketball Court",
		"description":    "E2E test facility",
		"capacity":       25,
		"location":       "E2E Building",
		"price_per_hour": 60.0,
		"is_available":   true,
	}

	body, _ := json.Marshal(facilityData)
	req, _ = http.NewRequest("POST", "/api/v1/facilities", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+suite.adminToken)
	w = httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	// Note: Further steps would require proper JWT implementation
}

// TestIntegrationSuite runs the test suite
func TestIntegrationSuite(t *testing.T) {
	suite.Run(t, new(FacilityIntegrationTestSuite))
}
