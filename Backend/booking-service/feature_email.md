# Email Notification Feature Specification

## Overview
Implement email notifications for the booking-service using [Resend.com](https://resend.com) API to automatically notify users and administrators about booking events.

## Objectives
- Send automated email notifications for booking lifecycle events
- Improve user experience with timely updates
- Keep administrators informed of booking activities
- Ensure reliable email delivery using Resend.com infrastructure

## Feature Scope

### 1. Email Triggers
Email notifications will be sent for the following booking events:

#### User Notifications
- **Booking Created** - When a new booking is submitted (Status: Pending)
- **Booking Confirmed** - When admin/staff approves a booking (Status: Confirmed)
- **Booking Cancelled** - When a booking is cancelled by user or admin
- **Booking Completed** - When a booking is marked as completed

#### Admin/Staff Notifications
- **New Booking Request** - Alert when a new booking requires review
- **Booking Cancelled** - Alert when a user cancels their booking

### 2. Email Templates

#### User Email - Booking Created
```
Subject: Booking Request Submitted - [Facility Name]
Body:
- Booking ID
- Facility name
- Date and time slot
- Status (Pending)
- Next steps information
```

#### User Email - Booking Confirmed
```
Subject: Booking Confirmed - [Facility Name]
Body:
- Booking confirmation details
- Facility name, date, time slot
- Location/access information
- Cancellation policy reminder
```

#### User Email - Booking Cancelled
```
Subject: Booking Cancelled - [Facility Name]
Body:
- Cancellation confirmation
- Original booking details
- Reason (if provided)
- Link to make new booking
```

#### Admin Email - New Booking Request
```
Subject: New Booking Request - [Facility Name]
Body:
- User details (name, email)
- Facility and time slot
- Booking ID
- Quick action links (approve/reject)
```

### 3. Technical Implementation

#### Dependencies
```go
// Add to go.mod
github.com/resendlabs/resend-go/v2 latest
```

#### Environment Variables
```env
RESEND_API_KEY=re_xxxxxxxxxxxxx
RESEND_FROM_EMAIL=noreply@yourdomain.com
ADMIN_NOTIFICATION_EMAIL=admin@yourdomain.com
RESEND_ENABLED=true  // Feature flag to enable/disable
```

#### Service Architecture
```
booking-service/
├── services/
│   └── email_service.go       // Resend.com integration
├── templates/
│   ├── booking_created.html
│   ├── booking_confirmed.html
│   ├── booking_cancelled.html
│   ├── booking_completed.html
│   └── admin_new_booking.html
└── models/
    └── email.go               // Email model structs
```

#### Core Components

**1. Email Service** (`services/email_service.go`)
```go
type EmailService struct {
    client *resend.Client
    fromEmail string
    adminEmail string
    enabled bool
}

Methods:
- NewEmailService() *EmailService
- SendBookingCreated(booking *models.Booking) error
- SendBookingConfirmed(booking *models.Booking) error
- SendBookingCancelled(booking *models.Booking) error
- SendBookingCompleted(booking *models.Booking) error
- SendAdminNewBooking(booking *models.Booking) error
- SendEmail(to, subject, html string) error
```

**2. Email Templates** (HTML templates)
- Use Go's `html/template` package
- Responsive design (mobile-friendly)
- Include booking details in tabular format
- Brand colors and logo (optional)
- Clear call-to-action buttons

**3. Integration Points**
Modify existing handlers to trigger emails:

- `handlers/booking.go::CreateBooking()`
  - Send user confirmation email
  - Send admin notification email

- `handlers/booking.go::UpdateBookingStatus()`
  - Send confirmation email when status = "Confirmed"
  - Send completion email when status = "Completed"

- `handlers/booking.go::CancelBooking()`
  - Send cancellation confirmation to user
  - Send cancellation alert to admin

### 4. Error Handling
- Email failures should NOT block booking operations
- Log all email errors for monitoring
- Implement retry mechanism for failed emails (optional)
- Graceful degradation if Resend API is unavailable

```go
// Example error handling
if err := emailService.SendBookingCreated(&booking); err != nil {
    log.Printf("Failed to send booking created email: %v", err)
    // Continue with booking creation
}
```

### 5. Configuration & Feature Flags
- `RESEND_ENABLED` flag to toggle email functionality
- Ability to disable emails in development/testing
- Rate limiting considerations for bulk operations

### 6. Testing Strategy

#### Unit Tests
- Mock Resend API client
- Test email template rendering
- Test error handling paths

#### Integration Tests
- Test with Resend test mode
- Verify email content accuracy
- Test all trigger points

#### Manual Testing Checklist
- [ ] Create booking → User receives creation email
- [ ] Admin approves → User receives confirmation email
- [ ] User cancels → User receives cancellation email
- [ ] New booking → Admin receives notification email
- [ ] Email contains correct booking details
- [ ] Links in emails work correctly
- [ ] Emails render properly on mobile devices

### 7. Security Considerations
- Store Resend API key in environment variables (never commit)
- Validate email addresses before sending
- Rate limiting to prevent email spam
- No sensitive data in email bodies (avoid passwords, tokens)
- Use HTTPS for any links in emails

### 8. Monitoring & Logging
- Log all email sending attempts
- Track email delivery success/failure rates
- Monitor Resend API usage and quotas
- Alert on high failure rates

```go
// Logging structure
log.Printf("[EMAIL] Type: %s, To: %s, BookingID: %d, Status: %s, Error: %v",
    emailType, recipientEmail, bookingID, status, err)
```

## Implementation Phases

### Phase 1: Setup & Basic Integration
1. Add Resend SDK dependency
2. Create EmailService with basic send functionality
3. Add environment variables
4. Implement simple text-based emails

### Phase 2: Template Development
1. Create HTML email templates
2. Implement template rendering
3. Add booking details to templates
4. Test responsive design

### Phase 3: Handler Integration
1. Integrate email sending into booking handlers
2. Add error handling and logging
3. Test all trigger points
4. Implement feature flag

### Phase 4: Polish & Production
1. Add retry mechanism
2. Implement monitoring
3. Performance testing
4. Documentation and deployment

## Success Metrics
- Email delivery rate > 99%
- Email sending time < 2 seconds
- Zero blocking failures (booking operations succeed even if email fails)
- User satisfaction with timely notifications

## Future Enhancements
- SMS notifications integration
- In-app notification system
- Email preferences management (user can opt-out)
- Digest emails (daily/weekly summaries)
- Reminder emails before booking time
- Email analytics and open rates

## Resources
- [Resend Documentation](https://resend.com/docs)
- [Resend Go SDK](https://github.com/resendlabs/resend-go)
- [Go HTML Templates](https://pkg.go.dev/html/template)

## Notes
- Resend.com offers 3,000 free emails/month (as of 2024)
- Production domains must be verified in Resend dashboard
- Testing can use `@resend.dev` test addresses
- Email delivery time: typically < 1 second

---

## Implementation Task Checklist

### Phase 1: Setup & Basic Integration

#### 1.1 Environment Setup
- [ ] Create Resend.com account at https://resend.com
- [ ] Generate API key from Resend dashboard
- [ ] Verify domain in Resend (for production) or use test mode
- [ ] Add environment variables to `.env.example`:
  ```env
  RESEND_API_KEY=
  RESEND_FROM_EMAIL=noreply@yourdomain.com
  ADMIN_NOTIFICATION_EMAIL=admin@yourdomain.com
  RESEND_ENABLED=true
  ```
- [ ] Add environment variables to local `.env` file (don't commit)
- [ ] Add environment variables to docker-compose.yml
- [ ] Update deployment configs with environment variables

#### 1.2 Install Dependencies
- [ ] Add Resend SDK to `go.mod`:
  ```bash
  cd Backend/booking-service
  go get github.com/resendlabs/resend-go/v2
  ```
- [ ] Run `go mod tidy` to clean up dependencies
- [ ] Verify no dependency conflicts

#### 1.3 Create Directory Structure
- [ ] Create `booking-service/templates/` directory
- [ ] Create `booking-service/services/email_service.go` file
- [ ] Create `booking-service/models/email.go` file

### Phase 2: Core Email Service Implementation

#### 2.1 Email Models
- [ ] Create email structs in `models/email.go`:
  - [ ] `EmailData` struct with common fields
  - [ ] `BookingEmailData` struct with booking-specific fields
  - [ ] Email type constants (Created, Confirmed, Cancelled, Completed)

#### 2.2 Email Service
- [ ] Implement `EmailService` struct in `services/email_service.go`
- [ ] Implement `NewEmailService()` constructor:
  - [ ] Initialize Resend client
  - [ ] Load environment variables
  - [ ] Handle feature flag (RESEND_ENABLED)
- [ ] Implement base `SendEmail(to, subject, html string)` method
- [ ] Add error handling and logging
- [ ] Add email validation function

#### 2.3 Booking-Specific Email Methods
- [ ] Implement `SendBookingCreated(booking *models.Booking)`:
  - [ ] Load template
  - [ ] Render with booking data
  - [ ] Send to user email
  - [ ] Log result
- [ ] Implement `SendBookingConfirmed(booking *models.Booking)`
- [ ] Implement `SendBookingCancelled(booking *models.Booking, reason string)`
- [ ] Implement `SendBookingCompleted(booking *models.Booking)`
- [ ] Implement `SendAdminNewBooking(booking *models.Booking)`

### Phase 3: Email Template Development

#### 3.1 Base Template Structure
- [ ] Create base HTML template with:
  - [ ] Responsive CSS (mobile-friendly)
  - [ ] Header with logo/branding
  - [ ] Footer with contact info
  - [ ] Color scheme matching brand

#### 3.2 User Email Templates
- [ ] Create `templates/booking_created.html`:
  - [ ] Welcome message
  - [ ] Booking details table (ID, facility, date, time)
  - [ ] Status indicator (Pending)
  - [ ] Next steps information
  - [ ] Contact support link
- [ ] Create `templates/booking_confirmed.html`:
  - [ ] Confirmation message
  - [ ] Booking details
  - [ ] Location/access information
  - [ ] Add to calendar button (optional)
  - [ ] Cancellation policy
- [ ] Create `templates/booking_cancelled.html`:
  - [ ] Cancellation confirmation
  - [ ] Original booking details
  - [ ] Reason (if provided)
  - [ ] "Book Again" CTA button
- [ ] Create `templates/booking_completed.html`:
  - [ ] Thank you message
  - [ ] Completed booking summary
  - [ ] Feedback request (optional)
  - [ ] Book again CTA

#### 3.3 Admin Email Templates
- [ ] Create `templates/admin_new_booking.html`:
  - [ ] Alert message
  - [ ] User details (name, email, ID)
  - [ ] Booking details
  - [ ] Quick action buttons (Approve/Reject)
  - [ ] Link to admin dashboard
- [ ] Create `templates/admin_booking_cancelled.html`:
  - [ ] Cancellation alert
  - [ ] User and booking details
  - [ ] Cancellation reason
  - [ ] Link to view history

#### 3.4 Template Testing
- [ ] Test templates render correctly with sample data
- [ ] Test responsive design on mobile devices
- [ ] Test email clients (Gmail, Outlook, Apple Mail)
- [ ] Verify all variables are properly escaped
- [ ] Check for broken links

### Phase 4: Handler Integration

#### 4.1 Initialize Email Service
- [ ] Add EmailService to main.go initialization
- [ ] Pass EmailService to BookingHandler struct
- [ ] Update BookingHandler type definition:
  ```go
  type BookingHandler struct {
      FacilityService *services.FacilityService
      UserService     *services.UserService
      EmailService    *services.EmailService
  }
  ```

#### 4.2 Integrate into CreateBooking Handler
- [ ] Add email sending after successful booking creation
- [ ] Send user confirmation email (async/goroutine)
- [ ] Send admin notification email (async/goroutine)
- [ ] Add error handling (log but don't block)
- [ ] Add feature flag check

#### 4.3 Integrate into UpdateBookingStatus Handler
- [ ] Add conditional email sending based on new status:
  - [ ] If status = "Confirmed" → Send confirmation email
  - [ ] If status = "Completed" → Send completion email
- [ ] Handle async sending
- [ ] Add logging

#### 4.4 Integrate into CancelBooking Handler
- [ ] Send user cancellation email
- [ ] Send admin cancellation alert
- [ ] Include cancellation reason if available
- [ ] Handle async sending

### Phase 5: Error Handling & Resilience

#### 5.1 Graceful Degradation
- [ ] Ensure email failures don't block booking operations
- [ ] Add try-catch/recover mechanisms
- [ ] Return booking success even if email fails
- [ ] Log all email errors with context

#### 5.2 Retry Logic (Optional)
- [ ] Implement retry mechanism for failed sends (3 attempts)
- [ ] Add exponential backoff
- [ ] Queue failed emails for later retry
- [ ] Add retry status to logs

#### 5.3 Validation
- [ ] Validate email addresses before sending
- [ ] Check for empty/nil booking data
- [ ] Verify template files exist
- [ ] Validate environment variables on startup

### Phase 6: Testing

#### 6.1 Unit Tests
- [ ] Create `services/email_service_test.go`
- [ ] Test `NewEmailService()` initialization
- [ ] Test email validation function
- [ ] Test template rendering with mock data
- [ ] Test error handling paths
- [ ] Mock Resend API client responses
- [ ] Test feature flag toggling

#### 6.2 Integration Tests
- [ ] Set up test environment with Resend test mode
- [ ] Test CreateBooking → emails sent
- [ ] Test UpdateBookingStatus → confirmation email sent
- [ ] Test CancelBooking → cancellation emails sent
- [ ] Test admin notifications triggered
- [ ] Verify email content contains correct data
- [ ] Test with invalid email addresses
- [ ] Test with Resend API unavailable

#### 6.3 Manual Testing
- [ ] Create test booking as regular user
- [ ] Verify user receives creation email
- [ ] Verify admin receives notification email
- [ ] Approve booking as admin
- [ ] Verify user receives confirmation email
- [ ] Cancel booking as user
- [ ] Verify cancellation emails sent
- [ ] Check all emails render properly on mobile
- [ ] Test all links in emails work
- [ ] Verify email deliverability (check spam folders)

### Phase 7: Configuration & Documentation

#### 7.1 Configuration Files
- [ ] Document all environment variables in README
- [ ] Add configuration validation on service startup
- [ ] Create `.env.template` with all required variables
- [ ] Update docker-compose.yml with email config
- [ ] Add configuration to Kubernetes/deployment configs

#### 7.2 Documentation
- [ ] Update `booking-service/README.md` with email setup
- [ ] Document Resend account setup process
- [ ] Document how to disable emails (feature flag)
- [ ] Add troubleshooting section for email issues
- [ ] Document email template customization
- [ ] Create runbook for monitoring email delivery

#### 7.3 Logging & Monitoring
- [ ] Add structured logging for all email events
- [ ] Log email send attempts with booking ID
- [ ] Log success/failure rates
- [ ] Add metrics for email delivery monitoring
- [ ] Set up alerts for high failure rates
- [ ] Document log format and monitoring queries

### Phase 8: Security & Compliance

#### 8.1 Security Review
- [ ] Verify API key is not committed to git
- [ ] Add `.env` to `.gitignore` if not present
- [ ] Review email content for sensitive data
- [ ] Implement rate limiting for email sending
- [ ] Add input sanitization for email addresses
- [ ] Use HTTPS for all links in emails

#### 8.2 Compliance
- [ ] Add unsubscribe link (if required by regulations)
- [ ] Include physical address (if required)
- [ ] Add privacy policy link
- [ ] Ensure GDPR/CAN-SPAM compliance
- [ ] Document data retention policy for email logs

### Phase 9: Performance Optimization

#### 9.1 Async Processing
- [ ] Ensure all email sending is non-blocking (goroutines)
- [ ] Add timeout for email sending operations
- [ ] Implement connection pooling if needed
- [ ] Test performance under load

#### 9.2 Template Caching
- [ ] Cache parsed email templates in memory
- [ ] Implement template hot-reloading (dev only)
- [ ] Optimize template rendering performance

### Phase 10: Deployment & Rollout

#### 10.1 Pre-Deployment
- [ ] Code review completed
- [ ] All tests passing
- [ ] Documentation updated
- [ ] Environment variables configured in all environments
- [ ] Resend domain verified (production)

#### 10.2 Staged Rollout
- [ ] Deploy to development environment
- [ ] Test end-to-end in dev
- [ ] Deploy to staging environment
- [ ] Perform UAT (User Acceptance Testing)
- [ ] Deploy to production with feature flag OFF
- [ ] Enable feature flag for 10% of users
- [ ] Monitor for 24 hours
- [ ] Gradually increase to 100%

#### 10.3 Post-Deployment
- [ ] Monitor email delivery rates
- [ ] Check error logs for issues
- [ ] Verify Resend API quota usage
- [ ] Collect user feedback
- [ ] Document any issues and resolutions

### Phase 11: Future Enhancements (Optional)

- [ ] Add email preferences management for users
- [ ] Implement reminder emails (1 day before booking)
- [ ] Add digest emails (daily/weekly summaries)
- [ ] Implement email templates versioning
- [ ] Add A/B testing for email content
- [ ] Integrate email analytics (open rates, click rates)
- [ ] Add SMS notifications using Twilio
- [ ] Create admin dashboard for email statistics
- [ ] Implement email queue for high-volume scenarios
- [ ] Add multi-language support for emails

---

## Quick Start Checklist (Minimal Viable Implementation)

For a basic working implementation, complete these essential tasks:

1. **Setup** (30 min)
   - [ ] Create Resend account and get API key
   - [ ] Add environment variables
   - [ ] Install Resend SDK

2. **Core Implementation** (2-3 hours)
   - [ ] Create `EmailService` with `SendEmail()` method
   - [ ] Create basic text email templates
   - [ ] Implement `SendBookingCreated()` method

3. **Integration** (1 hour)
   - [ ] Add EmailService to handlers
   - [ ] Integrate into `CreateBooking()` handler
   - [ ] Add error handling

4. **Testing** (1 hour)
   - [ ] Manual test: create booking and receive email
   - [ ] Verify email content is correct

**Total Time: ~5 hours for MVP**

---

**Document Version:** 1.0  
**Last Updated:** November 27, 2025  
**Status:** Ready for Implementation
