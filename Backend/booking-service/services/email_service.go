package services

import (
	"booking-service/models"
	"bytes"
	"fmt"
	"html/template"
	"log"
	"net/mail"
	"os"
	"path/filepath"

	"github.com/resend/resend-go/v2"
)

// EmailService handles sending emails via Resend
type EmailService struct {
	client     *resend.Client
	fromEmail  string
	adminEmail string
	enabled    bool
	templates  map[models.EmailType]*template.Template
}

// NewEmailService creates a new email service instance
func NewEmailService() *EmailService {
	apiKey := os.Getenv("RESEND_API_KEY")
	fromEmail := os.Getenv("RESEND_FROM_EMAIL")
	adminEmail := os.Getenv("ADMIN_NOTIFICATION_EMAIL")
	enabled := os.Getenv("RESEND_ENABLED")

	if fromEmail == "" {
		fromEmail = "onboarding@resend.dev" // Resend test email
	}

	if adminEmail == "" {
		adminEmail = "admin@example.com"
	}

	// Feature flag - default to false if not set or if API key is missing
	isEnabled := enabled == "true" && apiKey != ""

	var client *resend.Client
	if isEnabled {
		client = resend.NewClient(apiKey)
	}

	service := &EmailService{
		client:     client,
		fromEmail:  fromEmail,
		adminEmail: adminEmail,
		enabled:    isEnabled,
		templates:  make(map[models.EmailType]*template.Template),
	}

	// Load templates
	if isEnabled {
		service.loadTemplates()
	}

	if !isEnabled {
		log.Println("[EMAIL] Email service is DISABLED (RESEND_ENABLED=false or missing API key)")
	} else {
		log.Printf("[EMAIL] Email service initialized (from: %s, admin: %s)", fromEmail, adminEmail)
	}

	return service
}

// loadTemplates loads all email templates from the templates directory
func (s *EmailService) loadTemplates() {
	templatesDir := "templates"
	templateFiles := map[models.EmailType]string{
		models.EmailTypeBookingCreated:   "booking_created.html",
		models.EmailTypeBookingConfirmed: "booking_confirmed.html",
		models.EmailTypeBookingCancelled: "booking_cancelled.html",
		models.EmailTypeBookingCompleted: "booking_completed.html",
		models.EmailTypeAdminNewBooking:  "admin_new_booking.html",
	}

	for emailType, filename := range templateFiles {
		templatePath := filepath.Join(templatesDir, filename)

		// Check if file exists
		if _, err := os.Stat(templatePath); os.IsNotExist(err) {
			log.Printf("[EMAIL] Template file not found: %s, using default template", templatePath)
			s.templates[emailType] = s.getDefaultTemplate(emailType)
			continue
		}

		tmpl, err := template.ParseFiles(templatePath)
		if err != nil {
			log.Printf("[EMAIL] Error parsing template %s: %v, using default", templatePath, err)
			s.templates[emailType] = s.getDefaultTemplate(emailType)
			continue
		}

		s.templates[emailType] = tmpl
		log.Printf("[EMAIL] Loaded template: %s", filename)
	}
}

// getDefaultTemplate returns a simple default template for the given email type
func (s *EmailService) getDefaultTemplate(emailType models.EmailType) *template.Template {
	var templateStr string

	switch emailType {
	case models.EmailTypeBookingCreated:
		templateStr = `
<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
	<h2 style="color: #2563eb;">Booking Request Submitted</h2>
	<p>Dear {{.UserName}},</p>
	<p>Your booking request has been successfully submitted and is pending approval.</p>
	<table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Booking ID:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.BookingID}}</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Facility:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.FacilityName}}</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Date:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.Date}}</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Time Slot:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.TimeSlot}}</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Status:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb; color: #f59e0b;">{{.Status}}</td>
		</tr>
	</table>
	<p>We will notify you once your booking has been reviewed by our team.</p>
	<p>Thank you!</p>
</body>
</html>`

	case models.EmailTypeBookingConfirmed:
		templateStr = `
<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
	<h2 style="color: #16a34a;">Booking Confirmed!</h2>
	<p>Dear {{.UserName}},</p>
	<p>Great news! Your booking has been confirmed.</p>
	<table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Booking ID:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.BookingID}}</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Facility:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.FacilityName}}</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Date:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.Date}}</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Time Slot:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.TimeSlot}}</td>
		</tr>
	</table>
	<p>Please arrive on time and bring any necessary identification.</p>
	<p>Looking forward to seeing you!</p>
</body>
</html>`

	case models.EmailTypeBookingCancelled:
		templateStr = `
<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
	<h2 style="color: #dc2626;">Booking Cancelled</h2>
	<p>Dear {{.UserName}},</p>
	<p>Your booking has been cancelled.</p>
	<table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Booking ID:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.BookingID}}</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Facility:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.FacilityName}}</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Date:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.Date}}</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Time Slot:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.TimeSlot}}</td>
		</tr>
	</table>
	{{if .Reason}}<p><strong>Reason:</strong> {{.Reason}}</p>{{end}}
	<p>We hope to serve you again in the future!</p>
</body>
</html>`

	case models.EmailTypeBookingCompleted:
		templateStr = `
<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
	<h2 style="color: #16a34a;">Booking Completed</h2>
	<p>Dear {{.UserName}},</p>
	<p>Thank you for using our facility!</p>
	<table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Booking ID:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.BookingID}}</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Facility:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.FacilityName}}</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Date:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.Date}}</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Time Slot:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.TimeSlot}}</td>
		</tr>
	</table>
	<p>We hope you had a great experience. Feel free to book with us again!</p>
</body>
</html>`

	case models.EmailTypeAdminNewBooking:
		templateStr = `
<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
	<h2 style="color: #2563eb;">New Booking Request</h2>
	<p>A new booking request requires your attention.</p>
	<table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Booking ID:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.BookingID}}</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">User:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.UserName}} ({{.UserEmail}})</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Facility:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.FacilityName}}</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Date:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.Date}}</td>
		</tr>
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Time Slot:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.TimeSlot}}</td>
		</tr>
		{{if .Notes}}
		<tr>
			<td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold;">Notes:</td>
			<td style="padding: 10px; border: 1px solid #e5e7eb;">{{.Notes}}</td>
		</tr>
		{{end}}
	</table>
	<p>Please review and approve/reject this booking in the admin panel.</p>
</body>
</html>`

	default:
		templateStr = "<html><body><p>Email notification</p></body></html>"
	}

	tmpl, err := template.New("default").Parse(templateStr)
	if err != nil {
		log.Printf("[EMAIL] Error creating default template: %v", err)
		// Return a very basic template
		basicTmpl, _ := template.New("basic").Parse("<html><body><p>Email notification</p></body></html>")
		return basicTmpl
	}

	return tmpl
}

// isValidEmail checks if an email address is valid
func isValidEmail(email string) bool {
	_, err := mail.ParseAddress(email)
	return err == nil
}

// SendEmail sends a generic email using Resend
func (s *EmailService) SendEmail(to, subject, html string) error {
	if !s.enabled {
		log.Printf("[EMAIL] Skipping email send (service disabled): to=%s, subject=%s", to, subject)
		return nil
	}

	if !isValidEmail(to) {
		return fmt.Errorf("invalid email address: %s", to)
	}

	params := &resend.SendEmailRequest{
		From:    s.fromEmail,
		To:      []string{to},
		Subject: subject,
		Html:    html,
	}

	sent, err := s.client.Emails.Send(params)
	if err != nil {
		log.Printf("[EMAIL] Failed to send email: to=%s, subject=%s, error=%v", to, subject, err)
		return fmt.Errorf("failed to send email: %w", err)
	}

	log.Printf("[EMAIL] Email sent successfully: id=%s, to=%s, subject=%s", sent.Id, to, subject)
	return nil
}

// renderTemplate renders an email template with the given data
func (s *EmailService) renderTemplate(emailType models.EmailType, data *models.BookingEmailData) (string, error) {
	tmpl, exists := s.templates[emailType]
	if !exists {
		return "", fmt.Errorf("template not found for email type: %s", emailType)
	}

	var buf bytes.Buffer
	if err := tmpl.Execute(&buf, data); err != nil {
		return "", fmt.Errorf("failed to render template: %w", err)
	}

	return buf.String(), nil
}

// SendBookingCreated sends a booking creation confirmation email to the user
func (s *EmailService) SendBookingCreated(booking *models.Booking) error {
	if !s.enabled {
		return nil
	}

	data := &models.BookingEmailData{
		BookingID:    booking.ID,
		UserName:     booking.UserName,
		UserEmail:    booking.UserEmail,
		FacilityName: booking.FacilityName,
		Date:         booking.Date,
		TimeSlot:     booking.TimeSlot,
		Status:       booking.Status,
		Notes:        booking.Notes,
	}

	html, err := s.renderTemplate(models.EmailTypeBookingCreated, data)
	if err != nil {
		log.Printf("[EMAIL] Failed to render booking created template: %v", err)
		return err
	}

	subject := fmt.Sprintf("Booking Request Submitted - %s", booking.FacilityName)

	// Send email asynchronously to not block the request
	go func() {
		if err := s.SendEmail(booking.UserEmail, subject, html); err != nil {
			log.Printf("[EMAIL] Error sending booking created email: %v", err)
		}
	}()

	return nil
}

// SendBookingConfirmed sends a booking confirmation email to the user
func (s *EmailService) SendBookingConfirmed(booking *models.Booking) error {
	if !s.enabled {
		return nil
	}

	data := &models.BookingEmailData{
		BookingID:    booking.ID,
		UserName:     booking.UserName,
		UserEmail:    booking.UserEmail,
		FacilityName: booking.FacilityName,
		Date:         booking.Date,
		TimeSlot:     booking.TimeSlot,
		Status:       booking.Status,
	}

	html, err := s.renderTemplate(models.EmailTypeBookingConfirmed, data)
	if err != nil {
		log.Printf("[EMAIL] Failed to render booking confirmed template: %v", err)
		return err
	}

	subject := fmt.Sprintf("Booking Confirmed - %s", booking.FacilityName)

	go func() {
		if err := s.SendEmail(booking.UserEmail, subject, html); err != nil {
			log.Printf("[EMAIL] Error sending booking confirmed email: %v", err)
		}
	}()

	return nil
}

// SendBookingCancelled sends a booking cancellation email to the user
func (s *EmailService) SendBookingCancelled(booking *models.Booking, reason string) error {
	if !s.enabled {
		return nil
	}

	data := &models.BookingEmailData{
		BookingID:    booking.ID,
		UserName:     booking.UserName,
		UserEmail:    booking.UserEmail,
		FacilityName: booking.FacilityName,
		Date:         booking.Date,
		TimeSlot:     booking.TimeSlot,
		Reason:       reason,
	}

	html, err := s.renderTemplate(models.EmailTypeBookingCancelled, data)
	if err != nil {
		log.Printf("[EMAIL] Failed to render booking cancelled template: %v", err)
		return err
	}

	subject := fmt.Sprintf("Booking Cancelled - %s", booking.FacilityName)

	go func() {
		if err := s.SendEmail(booking.UserEmail, subject, html); err != nil {
			log.Printf("[EMAIL] Error sending booking cancelled email: %v", err)
		}
	}()

	return nil
}

// SendBookingCompleted sends a booking completion email to the user
func (s *EmailService) SendBookingCompleted(booking *models.Booking) error {
	if !s.enabled {
		return nil
	}

	data := &models.BookingEmailData{
		BookingID:    booking.ID,
		UserName:     booking.UserName,
		UserEmail:    booking.UserEmail,
		FacilityName: booking.FacilityName,
		Date:         booking.Date,
		TimeSlot:     booking.TimeSlot,
	}

	html, err := s.renderTemplate(models.EmailTypeBookingCompleted, data)
	if err != nil {
		log.Printf("[EMAIL] Failed to render booking completed template: %v", err)
		return err
	}

	subject := fmt.Sprintf("Booking Completed - %s", booking.FacilityName)

	go func() {
		if err := s.SendEmail(booking.UserEmail, subject, html); err != nil {
			log.Printf("[EMAIL] Error sending booking completed email: %v", err)
		}
	}()

	return nil
}

// SendAdminNewBooking sends a notification to admin about a new booking
func (s *EmailService) SendAdminNewBooking(booking *models.Booking) error {
	if !s.enabled {
		return nil
	}

	data := &models.BookingEmailData{
		BookingID:    booking.ID,
		UserName:     booking.UserName,
		UserEmail:    booking.UserEmail,
		FacilityName: booking.FacilityName,
		Date:         booking.Date,
		TimeSlot:     booking.TimeSlot,
		Notes:        booking.Notes,
	}

	html, err := s.renderTemplate(models.EmailTypeAdminNewBooking, data)
	if err != nil {
		log.Printf("[EMAIL] Failed to render admin new booking template: %v", err)
		return err
	}

	subject := fmt.Sprintf("New Booking Request - %s", booking.FacilityName)

	go func() {
		if err := s.SendEmail(s.adminEmail, subject, html); err != nil {
			log.Printf("[EMAIL] Error sending admin new booking email: %v", err)
		}
	}()

	return nil
}
