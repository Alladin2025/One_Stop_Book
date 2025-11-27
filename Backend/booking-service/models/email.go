package models

// EmailType represents the type of email notification
type EmailType string

const (
	EmailTypeBookingCreated   EmailType = "booking_created"
	EmailTypeBookingConfirmed EmailType = "booking_confirmed"
	EmailTypeBookingCancelled EmailType = "booking_cancelled"
	EmailTypeBookingCompleted EmailType = "booking_completed"
	EmailTypeAdminNewBooking  EmailType = "admin_new_booking"
	EmailTypeAdminCancelled   EmailType = "admin_cancelled"
)

// BookingEmailData contains all data needed for booking email templates
type BookingEmailData struct {
	BookingID    uint
	UserName     string
	UserEmail    string
	FacilityName string
	Date         string
	TimeSlot     string
	Status       BookingStatus
	Notes        string
	Reason       string // For cancellation emails
}

// EmailRequest represents a generic email sending request
type EmailRequest struct {
	To      string
	Subject string
	HTML    string
}
