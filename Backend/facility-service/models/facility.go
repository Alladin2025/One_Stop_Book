package models

import (
	"time"

	"gorm.io/gorm"
)

type FacilityType string

const (
	TypeBasketballCourt FacilityType = "Basketball Court"
	TypeFootballField   FacilityType = "Football Field"
	TypeTennisCourts    FacilityType = "Tennis Courts"
	TypeSwimmingPool    FacilityType = "Swimming Pool"
)

type Facility struct {
	ID          uint           `gorm:"primarykey" json:"id"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
	Name        string         `gorm:"not null" json:"name"`
	Type        FacilityType   `gorm:"type:varchar(50);not null" json:"type"`
	Description string         `json:"description"`
	Capacity    int            `gorm:"default:0" json:"capacity"`
	Location    string         `json:"location"`
	College     string         `json:"college"`
	OpenTime    string         `json:"open_time"`  // Format: "09:00"
	CloseTime   string         `json:"close_time"` // Format: "18:00"
	ImageURL    string         `json:"image_url"`
	IsAvailable bool           `gorm:"default:true" json:"is_available"`
	Status      string         `gorm:"default:'Available'" json:"status"`
	Features    string         `gorm:"type:text" json:"features"` // JSON string of features array
}

// TimeSlot represents available time slots for facilities
type TimeSlot struct {
	ID         uint           `gorm:"primarykey" json:"id"`
	CreatedAt  time.Time      `json:"created_at"`
	UpdatedAt  time.Time      `json:"updated_at"`
	DeletedAt  gorm.DeletedAt `gorm:"index" json:"-"`
	FacilityID uint           `gorm:"not null" json:"facility_id"`
	StartTime  string         `gorm:"not null" json:"start_time"`  // Format: "09:00"
	EndTime    string         `gorm:"not null" json:"end_time"`    // Format: "10:00"
	DayOfWeek  int            `gorm:"not null" json:"day_of_week"` // 0-6 (Sunday-Saturday)
	IsActive   bool           `gorm:"default:true" json:"is_active"`
}

type FacilityResponse struct {
	ID          uint         `json:"id"`
	Name        string       `json:"name"`
	Type        FacilityType `json:"type"`
	Description string       `json:"description"`
	Capacity    int          `json:"capacity"`
	Location    string       `json:"location"`
	College     string       `json:"college"`
	OpenTime    string       `json:"open_time"`
	CloseTime   string       `json:"close_time"`
	ImageURL    string       `json:"image_url"`
	IsAvailable bool         `json:"is_available"`
	Status      string       `json:"status"`
	Features    string       `json:"features"`
	CreatedAt   time.Time    `json:"created_at"`
}

func (f *Facility) ToResponse() FacilityResponse {
	return FacilityResponse{
		ID:          f.ID,
		Name:        f.Name,
		Type:        f.Type,
		Description: f.Description,
		Capacity:    f.Capacity,
		Location:    f.Location,
		College:     f.College,
		OpenTime:    f.OpenTime,
		CloseTime:   f.CloseTime,
		ImageURL:    f.ImageURL,
		IsAvailable: f.IsAvailable,
		Status:      f.Status,
		Features:    f.Features,
		CreatedAt:   f.CreatedAt,
	}
}
