package integration_test

import (
	"auth-service/database"
	"auth-service/handlers"
	"auth-service/models"
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/ground-booking/shared/middleware"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/suite"
)

// AuthIntegrationTestSuite defines the test suite
type AuthIntegrationTestSuite struct {
	suite.Suite
	router     *gin.Engine
	handler    *handlers.AuthHandler
	jwtSecret  string
	testToken  string
	testUserID uint
}

// SetupSuite runs once before all tests
func (suite *AuthIntegrationTestSuite) SetupSuite() {
	// Set Gin to test mode
	gin.SetMode(gin.TestMode)

	// Initialize test database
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

	// Clean up any existing test data
	db := database.GetDB()
	db.Exec("DELETE FROM users WHERE email LIKE '%@test.com'")

	// Set JWT secret
	suite.jwtSecret = "test-secret-key"

	// Initialize handler with JWT configuration
	suite.handler = &handlers.AuthHandler{
		JWTSecret:     suite.jwtSecret,
		JWTExpiration: 24,
	}

	// Setup router
	suite.router = gin.New()
	suite.setupRoutes()
}

// TearDownSuite runs once after all tests
func (suite *AuthIntegrationTestSuite) TearDownSuite() {
	// Clean up test data
	database.GetDB().Exec("DELETE FROM users WHERE email LIKE '%@test.com'")
}

// SetupTest runs before each test
func (suite *AuthIntegrationTestSuite) SetupTest() {
	// Additional per-test setup if needed
}

// setupRoutes configures the test routes
func (suite *AuthIntegrationTestSuite) setupRoutes() {
	api := suite.router.Group("/api/v1")
	{
		// Public routes
		auth := api.Group("/auth")
		{
			auth.POST("/register", suite.handler.Register)
			auth.POST("/login", suite.handler.Login)
		}

		// Protected routes
		protected := api.Group("/auth")
		protected.Use(middleware.AuthMiddleware(suite.jwtSecret))
		{
			protected.GET("/profile", suite.handler.GetProfile)
			protected.PUT("/profile", suite.handler.UpdateProfile)
		}

		// Admin routes
		adminProtected := api.Group("/users")
		adminProtected.Use(middleware.AuthMiddleware(suite.jwtSecret))
		adminProtected.Use(middleware.RoleMiddleware("admin"))
		{
			adminProtected.GET("", suite.handler.GetAllUsers)
			adminProtected.DELETE("/:id", suite.handler.DeleteUser)
		}
	}
}

// TestUserRegistration tests user registration flow
func (suite *AuthIntegrationTestSuite) TestUserRegistration() {
	// Test data
	registerData := map[string]interface{}{
		"name":     "Test User",
		"email":    "testuser@test.com",
		"password": "password123",
		"role":     "user",
	}

	body, _ := json.Marshal(registerData)
	req, _ := http.NewRequest("POST", "/api/v1/auth/register", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	// Assertions
	assert.Equal(suite.T(), http.StatusCreated, w.Code)

	var response map[string]interface{}
	err := json.Unmarshal(w.Body.Bytes(), &response)
	assert.NoError(suite.T(), err)
	assert.True(suite.T(), response["success"].(bool))
	assert.Contains(suite.T(), response, "data")

	// Verify user exists in database
	var user models.User
	err = database.GetDB().Where("email = ?", "testuser@test.com").First(&user).Error
	assert.NoError(suite.T(), err)
	assert.Equal(suite.T(), "Test User", user.Name)
	assert.Equal(suite.T(), models.Role("user"), user.Role)
}

// TestUserRegistrationDuplicateEmail tests duplicate email handling
func (suite *AuthIntegrationTestSuite) TestUserRegistrationDuplicateEmail() {
	// First registration
	registerData := map[string]interface{}{
		"name":     "First User",
		"email":    "duplicate@test.com",
		"password": "password123",
		"role":     "user",
	}

	body, _ := json.Marshal(registerData)
	req, _ := http.NewRequest("POST", "/api/v1/auth/register", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)
	assert.Equal(suite.T(), http.StatusCreated, w.Code)

	// Second registration with same email
	registerData["name"] = "Second User"
	body, _ = json.Marshal(registerData)
	req, _ = http.NewRequest("POST", "/api/v1/auth/register", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")

	w = httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	// Should fail
	assert.Equal(suite.T(), http.StatusConflict, w.Code)
}

// TestUserLogin tests user login flow
func (suite *AuthIntegrationTestSuite) TestUserLogin() {
	// First register a user
	registerData := map[string]interface{}{
		"name":     "Login Test User",
		"email":    "logintest@test.com",
		"password": "password123",
		"role":     "user",
	}

	body, _ := json.Marshal(registerData)
	req, _ := http.NewRequest("POST", "/api/v1/auth/register", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	// Now login
	loginData := map[string]interface{}{
		"email":    "logintest@test.com",
		"password": "password123",
	}

	body, _ = json.Marshal(loginData)
	req, _ = http.NewRequest("POST", "/api/v1/auth/login", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")

	w = httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	// Assertions
	assert.Equal(suite.T(), http.StatusOK, w.Code)

	var response map[string]interface{}
	err := json.Unmarshal(w.Body.Bytes(), &response)
	assert.NoError(suite.T(), err)
	assert.True(suite.T(), response["success"].(bool))

	data := response["data"].(map[string]interface{})
	assert.Contains(suite.T(), data, "token")
	assert.Contains(suite.T(), data, "user")

	// Store token for subsequent tests
	suite.testToken = data["token"].(string)
	user := data["user"].(map[string]interface{})
	suite.testUserID = uint(user["id"].(float64))
}

// TestUserLoginInvalidCredentials tests login with wrong password
func (suite *AuthIntegrationTestSuite) TestUserLoginInvalidCredentials() {
	loginData := map[string]interface{}{
		"email":    "logintest@test.com",
		"password": "wrongpassword",
	}

	body, _ := json.Marshal(loginData)
	req, _ := http.NewRequest("POST", "/api/v1/auth/login", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	// Should fail
	assert.Equal(suite.T(), http.StatusUnauthorized, w.Code)
}

// TestGetProfile tests getting user profile
func (suite *AuthIntegrationTestSuite) TestGetProfile() {
	// Ensure we have a token
	if suite.testToken == "" {
		suite.TestUserLogin()
	}

	req, _ := http.NewRequest("GET", "/api/v1/auth/profile", nil)
	req.Header.Set("Authorization", "Bearer "+suite.testToken)

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	// Assertions
	assert.Equal(suite.T(), http.StatusOK, w.Code)

	var response map[string]interface{}
	err := json.Unmarshal(w.Body.Bytes(), &response)
	assert.NoError(suite.T(), err)
	assert.True(suite.T(), response["success"].(bool))

	data := response["data"].(map[string]interface{})
	assert.Equal(suite.T(), "logintest@test.com", data["email"])
}

// TestGetProfileUnauthorized tests profile access without token
func (suite *AuthIntegrationTestSuite) TestGetProfileUnauthorized() {
	req, _ := http.NewRequest("GET", "/api/v1/auth/profile", nil)

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	// Should fail
	assert.Equal(suite.T(), http.StatusUnauthorized, w.Code)
}

// TestUpdateProfile tests updating user profile
func (suite *AuthIntegrationTestSuite) TestUpdateProfile() {
	// Ensure we have a token
	if suite.testToken == "" {
		suite.TestUserLogin()
	}

	updateData := map[string]interface{}{
		"name":       "Updated Name",
		"avatar_url": "https://example.com/avatar.jpg",
	}

	body, _ := json.Marshal(updateData)
	req, _ := http.NewRequest("PUT", "/api/v1/auth/profile", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+suite.testToken)

	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)

	// Assertions
	assert.Equal(suite.T(), http.StatusOK, w.Code)

	var response map[string]interface{}
	err := json.Unmarshal(w.Body.Bytes(), &response)
	assert.NoError(suite.T(), err)
	assert.True(suite.T(), response["success"].(bool))

	// Verify update in database
	var user models.User
	err = database.GetDB().First(&user, suite.testUserID).Error
	assert.NoError(suite.T(), err)
	assert.Equal(suite.T(), "Updated Name", user.Name)
	assert.Equal(suite.T(), "https://example.com/avatar.jpg", user.AvatarURL)
}

// TestEndToEndUserFlow tests complete user flow
func (suite *AuthIntegrationTestSuite) TestEndToEndUserFlow() {
	// Step 1: Register
	registerData := map[string]interface{}{
		"name":     "E2E Test User",
		"email":    "e2etest@test.com",
		"password": "password123",
		"role":     "user",
	}

	body, _ := json.Marshal(registerData)
	req, _ := http.NewRequest("POST", "/api/v1/auth/register", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)
	assert.Equal(suite.T(), http.StatusCreated, w.Code)

	// Step 2: Login
	loginData := map[string]interface{}{
		"email":    "e2etest@test.com",
		"password": "password123",
	}

	body, _ = json.Marshal(loginData)
	req, _ = http.NewRequest("POST", "/api/v1/auth/login", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	w = httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)
	assert.Equal(suite.T(), http.StatusOK, w.Code)

	var loginResponse map[string]interface{}
	json.Unmarshal(w.Body.Bytes(), &loginResponse)
	token := loginResponse["data"].(map[string]interface{})["token"].(string)

	// Step 3: Get Profile
	req, _ = http.NewRequest("GET", "/api/v1/auth/profile", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	w = httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)
	assert.Equal(suite.T(), http.StatusOK, w.Code)

	// Step 4: Update Profile
	updateData := map[string]interface{}{
		"name": "E2E Updated User",
	}

	body, _ = json.Marshal(updateData)
	req, _ = http.NewRequest("PUT", "/api/v1/auth/profile", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)
	w = httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)
	assert.Equal(suite.T(), http.StatusOK, w.Code)

	// Step 5: Verify Update
	req, _ = http.NewRequest("GET", "/api/v1/auth/profile", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	w = httptest.NewRecorder()
	suite.router.ServeHTTP(w, req)
	assert.Equal(suite.T(), http.StatusOK, w.Code)

	var profileResponse map[string]interface{}
	json.Unmarshal(w.Body.Bytes(), &profileResponse)
	profile := profileResponse["data"].(map[string]interface{})
	assert.Equal(suite.T(), "E2E Updated User", profile["name"])
}

// TestIntegrationSuite runs the test suite
func TestIntegrationSuite(t *testing.T) {
	suite.Run(t, new(AuthIntegrationTestSuite))
}
