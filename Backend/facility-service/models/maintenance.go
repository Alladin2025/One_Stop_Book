package models

import (
	"time"

	"gorm.io/gorm"
)

type MaintenanceStatus string

const (
	MaintenanceScheduled  MaintenanceStatus = "Scheduled"
	MaintenanceInProgress MaintenanceStatus = "InProgress"
	MaintenanceCompleted  MaintenanceStatus = "Completed"
	MaintenanceCancelled  MaintenanceStatus = "Cancelled"
)

type Maintenance struct {
	ID           uint              `gorm:"primarykey" json:"id"`
	CreatedAt    time.Time         `json:"created_at"`
	UpdatedAt    time.Time         `json:"updated_at"`
	DeletedAt    gorm.DeletedAt    `gorm:"index" json:"-"`
	FacilityID   uint              `gorm:"not null;index" json:"facility_id"`
	FacilityName string            `json:"facility_name"` // Denormalized
	StartDate    string            `gorm:"not null" json:"start_date"`
	EndDate      string            `gorm:"not null" json:"end_date"`
	Description  string            `gorm:"type:text;not null" json:"description"`
	Status       MaintenanceStatus `gorm:"type:varchar(20);default:'Scheduled'" json:"status"`
	Notes        string            `gorm:"type:text" json:"notes"`
}

type MaintenanceResponse struct {
	ID           uint              `json:"id"`
	FacilityID   uint              `json:"facility_id"`
	FacilityName string            `json:"facility_name"`
	StartDate    string            `json:"start_date"`
	EndDate      string            `json:"end_date"`
	Description  string            `json:"description"`
	Status       MaintenanceStatus `json:"status"`
	Notes        string            `json:"notes"`
	CreatedAt    time.Time         `json:"created_at"`
}

func (m *Maintenance) ToResponse() MaintenanceResponse {
	return MaintenanceResponse{
		ID:           m.ID,
		FacilityID:   m.FacilityID,
		FacilityName: m.FacilityName,
		StartDate:    m.StartDate,
		EndDate:      m.EndDate,
		Description:  m.Description,
		Status:       m.Status,
		Notes:        m.Notes,
		CreatedAt:    m.CreatedAt,
	}
}
