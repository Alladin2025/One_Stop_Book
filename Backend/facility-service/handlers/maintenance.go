package handlers

import (
	"facility-service/database"
	"facility-service/models"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/ground-booking/shared/utils"
)

type MaintenanceHandler struct{}

type CreateMaintenanceRequest struct {
	FacilityID  uint   `json:"facility_id" binding:"required"`
	StartDate   string `json:"start_date" binding:"required"`
	EndDate     string `json:"end_date" binding:"required"`
	Description string `json:"description" binding:"required"`
	Notes       string `json:"notes"`
}

type UpdateMaintenanceRequest struct {
	StartDate   string `json:"start_date"`
	EndDate     string `json:"end_date"`
	Description string `json:"description"`
	Status      string `json:"status"`
	Notes       string `json:"notes"`
}

// CreateMaintenance creates a new maintenance schedule (admin only)
func (h *MaintenanceHandler) CreateMaintenance(c *gin.Context) {
	var req CreateMaintenanceRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	// Get facility details
	var facility models.Facility
	if err := database.GetDB().First(&facility, req.FacilityID).Error; err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "Facility not found")
		return
	}

	maintenance := models.Maintenance{
		FacilityID:   req.FacilityID,
		FacilityName: facility.Name,
		StartDate:    req.StartDate,
		EndDate:      req.EndDate,
		Description:  req.Description,
		Status:       models.MaintenanceScheduled,
		Notes:        req.Notes,
	}

	if err := database.GetDB().Create(&maintenance).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to create maintenance schedule")
		return
	}

	// Update facility availability if maintenance is active
	if req.StartDate <= req.EndDate {
		facility.IsAvailable = false
		database.GetDB().Save(&facility)
	}

	utils.SuccessResponse(c, http.StatusCreated, "Maintenance schedule created successfully", maintenance.ToResponse())
}

// GetAllMaintenance returns all maintenance schedules
func (h *MaintenanceHandler) GetAllMaintenance(c *gin.Context) {
	var maintenances []models.Maintenance
	query := database.GetDB()

	// Filter by facility
	if facilityID := c.Query("facility_id"); facilityID != "" {
		query = query.Where("facility_id = ?", facilityID)
	}

	// Filter by status
	if status := c.Query("status"); status != "" {
		query = query.Where("status = ?", status)
	}

	if err := query.Order("start_date DESC").Find(&maintenances).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch maintenance schedules")
		return
	}

	var responses []models.MaintenanceResponse
	for _, maintenance := range maintenances {
		responses = append(responses, maintenance.ToResponse())
	}

	utils.SuccessResponse(c, http.StatusOK, "Maintenance schedules retrieved", responses)
}

// GetMaintenance returns a specific maintenance schedule
func (h *MaintenanceHandler) GetMaintenance(c *gin.Context) {
	maintenanceID := c.Param("id")

	var maintenance models.Maintenance
	if err := database.GetDB().First(&maintenance, maintenanceID).Error; err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "Maintenance schedule not found")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Maintenance schedule retrieved", maintenance.ToResponse())
}

// UpdateMaintenance updates a maintenance schedule (admin only)
func (h *MaintenanceHandler) UpdateMaintenance(c *gin.Context) {
	maintenanceID := c.Param("id")

	var req UpdateMaintenanceRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	var maintenance models.Maintenance
	if err := database.GetDB().First(&maintenance, maintenanceID).Error; err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "Maintenance schedule not found")
		return
	}

	// Update fields
	if req.StartDate != "" {
		maintenance.StartDate = req.StartDate
	}
	if req.EndDate != "" {
		maintenance.EndDate = req.EndDate
	}
	if req.Description != "" {
		maintenance.Description = req.Description
	}
	if req.Status != "" {
		maintenance.Status = models.MaintenanceStatus(req.Status)

		// Update facility availability based on status
		var facility models.Facility
		if err := database.GetDB().First(&facility, maintenance.FacilityID).Error; err == nil {
			if maintenance.Status == models.MaintenanceCompleted || maintenance.Status == models.MaintenanceCancelled {
				facility.IsAvailable = true
			} else {
				facility.IsAvailable = false
			}
			database.GetDB().Save(&facility)
		}
	}
	if req.Notes != "" {
		maintenance.Notes = req.Notes
	}

	if err := database.GetDB().Save(&maintenance).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to update maintenance schedule")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Maintenance schedule updated successfully", maintenance.ToResponse())
}

// DeleteMaintenance deletes a maintenance schedule (admin only)
func (h *MaintenanceHandler) DeleteMaintenance(c *gin.Context) {
	maintenanceID := c.Param("id")

	var maintenance models.Maintenance
	if err := database.GetDB().First(&maintenance, maintenanceID).Error; err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, "Maintenance schedule not found")
		return
	}

	// Restore facility availability
	var facility models.Facility
	if err := database.GetDB().First(&facility, maintenance.FacilityID).Error; err == nil {
		facility.IsAvailable = true
		database.GetDB().Save(&facility)
	}

	if err := database.GetDB().Delete(&maintenance).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to delete maintenance schedule")
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Maintenance schedule deleted successfully", nil)
}
