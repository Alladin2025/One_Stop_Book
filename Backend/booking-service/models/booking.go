package models

import (
	"time"

	"gorm.io/gorm"
)

type BookingStatus string

const (
	StatusPending   BookingStatus = "Pending"
	StatusConfirmed BookingStatus = "Confirmed"
	StatusCancelled BookingStatus = "Cancelled"
	StatusCompleted BookingStatus = "Completed"
)

type Booking struct {
	ID           uint           `gorm:"primarykey" json:"id"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"-"`
	UserID       uint           `gorm:"not null;index" json:"user_id"`
	FacilityID   uint           `gorm:"not null;index" json:"facility_id"`
	FacilityName string         `json:"facility_name"`             // Denormalized for performance
	Date         string         `gorm:"not null" json:"date"`      // Format: "2023-10-25"
	TimeSlot     string         `gorm:"not null" json:"time_slot"` // Format: "09:00 - 10:00"
	Status       BookingStatus  `gorm:"type:varchar(20);default:'Pending'" json:"status"`
	Notes        string         `gorm:"type:text" json:"notes"`
	UserEmail    string         `json:"user_email"` // Denormalized
	UserName     string         `json:"user_name"`  // Denormalized
}

type BookingResponse struct {
	ID           uint          `json:"id"`
	UserID       uint          `json:"user_id"`
	UserName     string        `json:"user_name"`
	UserEmail    string        `json:"user_email"`
	FacilityID   uint          `json:"facility_id"`
	FacilityName string        `json:"facility_name"`
	Date         string        `json:"date"`
	TimeSlot     string        `json:"time_slot"`
	Status       BookingStatus `json:"status"`
	Notes        string        `json:"notes"`
	CreatedAt    time.Time     `json:"created_at"`
}

func (b *Booking) ToResponse() BookingResponse {
	return BookingResponse{
		ID:           b.ID,
		UserID:       b.UserID,
		UserName:     b.UserName,
		UserEmail:    b.UserEmail,
		FacilityID:   b.FacilityID,
		FacilityName: b.FacilityName,
		Date:         b.Date,
		TimeSlot:     b.TimeSlot,
		Status:       b.Status,
		Notes:        b.Notes,
		CreatedAt:    b.CreatedAt,
	}
}

// Helper function to check if booking conflicts with existing bookings
func (b *Booking) HasConflict(db *gorm.DB) (bool, error) {
	var count int64
	err := db.Model(&Booking{}).
		Where("facility_id = ? AND date = ? AND time_slot = ? AND status IN (?, ?)",
			b.FacilityID, b.Date, b.TimeSlot, StatusConfirmed, StatusPending).
		Count(&count).Error

	if err != nil {
		return false, err
	}

	return count > 0, nil
}
