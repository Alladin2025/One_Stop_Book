package handlers

import (
	"facility-service/database"
	"facility-service/models"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/ground-booking/shared/utils"
)

type FacilityHandler struct{}

type CreateFacilityRequest struct {
	Name        string `json:"name" binding:"required"`
	Type        string `json:"type" binding:"required"`
	Description string `json:"description"`
	Capacity    int    `json:"capacity"`
	Location    string `json:"location"`
	College     string `json:"college"`
	OpenTime    string `json:"open_time"`
	CloseTime   string `json:"close_time"`
	ImageURL    string `json:"image_url"`
	Features    string `json:"features"`
}

type UpdateFacilityRequest struct {
	Name        string `json:"name"`
	Description string `json:"description"`
	Capacity    int    `json:"capacity"`
	Location    string `json:"location"`
	College     string `json:"college"`
	OpenTime    string `json:"open_time"`
	CloseTime   string `json:"close_time"`
	ImageURL    string `json:"image_url"`
	IsAvailable *bool  `json:"is_available"`
	Status      string `json:"status"`
	Features    string `json:"features"`
}

// GetAllFacilities returns all facilities
func (h *FacilityHandler) GetAllFacilities(c *gin.Context) {
	var facilities []models.Facility
	query := database.GetDB()

	// Filter by type if provided
	if facilityType := c.Query("type"); facilityType != "" {
		query = query.Where("type = ?", facilityType)
	}

	// Filter by availability
	if available := c.Query("available"); available == "true" {
		query = query.Where("is_available = ?", true)
	}

	if err := query.Find(&facilities).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch facilities")
		return
	}

	var responses []models.FacilityResponse
	for _, facility := range facilities {
		responses = append(responses, facility.ToResponse())
	}

	utils.SuccessResponse(c, http.StatusOK, "Facilities retrieved", responses)
}

// GetFacility returns a specific facility by ID
func (h *FacilityHandler) GetFacility(c *gin.Context) {
	facilityID := c.Param("id")

	var facility models.Facility
	if err := database.GetDB().First(&facility, facilityID).Error; err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "Facility not found")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Facility retrieved", facility.ToResponse())
}

// CreateFacility creates a new facility (admin only)
func (h *FacilityHandler) CreateFacility(c *gin.Context) {
	var req CreateFacilityRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	facility := models.Facility{
		Name:        utils.SanitizeString(req.Name),
		Type:        models.FacilityType(req.Type),
		Description: req.Description,
		Capacity:    req.Capacity,
		Location:    req.Location,
		College:     req.College,
		OpenTime:    req.OpenTime,
		CloseTime:   req.CloseTime,
		ImageURL:    req.ImageURL,
		IsAvailable: true,
		Status:      "Available",
		Features:    req.Features,
	}

	if err := database.GetDB().Create(&facility).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to create facility")
		return
	}

	utils.SuccessResponse(c, http.StatusCreated, "Facility created successfully", facility.ToResponse())
}

// UpdateFacility updates an existing facility (admin only)
func (h *FacilityHandler) UpdateFacility(c *gin.Context) {
	facilityID := c.Param("id")

	var req UpdateFacilityRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	var facility models.Facility
	if err := database.GetDB().First(&facility, facilityID).Error; err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "Facility not found")
		return
	}

	// Update fields
	if req.Name != "" {
		facility.Name = utils.SanitizeString(req.Name)
	}
	if req.Description != "" {
		facility.Description = req.Description
	}
	if req.Capacity > 0 {
		facility.Capacity = req.Capacity
	}
	if req.Location != "" {
		facility.Location = req.Location
	}
	if req.College != "" {
		facility.College = req.College
	}
	if req.OpenTime != "" {
		facility.OpenTime = req.OpenTime
	}
	if req.CloseTime != "" {
		facility.CloseTime = req.CloseTime
	}
	if req.ImageURL != "" {
		facility.ImageURL = req.ImageURL
	}
	if req.IsAvailable != nil {
		facility.IsAvailable = *req.IsAvailable
	}
	if req.Status != "" {
		facility.Status = req.Status
	}
	if req.Features != "" {
		facility.Features = req.Features
	}

	if err := database.GetDB().Save(&facility).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to update facility")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Facility updated successfully", facility.ToResponse())
}

// DeleteFacility deletes a facility (admin only)
func (h *FacilityHandler) DeleteFacility(c *gin.Context) {
	facilityID := c.Param("id")

	if err := database.GetDB().Delete(&models.Facility{}, facilityID).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to delete facility")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Facility deleted successfully", nil)
}

// GetFacilityTypes returns available facility types
func (h *FacilityHandler) GetFacilityTypes(c *gin.Context) {
	types := []string{
		string(models.TypeBasketballCourt),
		string(models.TypeFootballField),
		string(models.TypeTennisCourts),
		string(models.TypeSwimmingPool),
	}

	utils.SuccessResponse(c, http.StatusOK, "Facility types retrieved", types)
}

// GetTimeSlots returns available time slots for a facility
func (h *FacilityHandler) GetTimeSlots(c *gin.Context) {
	facilityID := c.Param("id")

	var timeSlots []models.TimeSlot
	if err := database.GetDB().Where("facility_id = ? AND is_active = ?", facilityID, true).Find(&timeSlots).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch time slots")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Time slots retrieved", timeSlots)
}
