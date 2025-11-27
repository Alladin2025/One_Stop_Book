# Email Notification Feature - Quick Setup Guide

## Implementation Status ✅
The email notification feature has been **successfully implemented** and integrated into the booking-service. The implementation includes Phase 1-5 from the feature specification:

- ✅ Resend SDK integration
- ✅ Email service with all booking notification methods
- ✅ Built-in HTML email templates (with fallbacks)
- ✅ Handler integration (CreateBooking, UpdateBookingStatus, CancelBooking)
- ✅ Error handling and graceful degradation
- ✅ Feature flag support

## Current Status
The email service is **DISABLED by default** (`RESEND_ENABLED=false`). This ensures the booking service works normally without requiring email configuration.

## How to Enable Email Notifications

### Step 1: Get Resend API Key
1. Sign up at [https://resend.com](https://resend.com)
2. Navigate to API Keys section
3. Create a new API key
4. Copy the key (starts with `re_`)

### Step 2: Configure Environment Variables

#### Option A: Local Development (.env file)
Create or update `Backend/booking-service/.env`:
```env
RESEND_API_KEY=re_your_actual_api_key_here
RESEND_FROM_EMAIL=onboarding@resend.dev
ADMIN_NOTIFICATION_EMAIL=your-admin@example.com
RESEND_ENABLED=true
```

#### Option B: Docker Environment (docker-compose.yml)
The docker-compose.yml already has the configuration. Create a `.env` file in the `Backend/` directory:
```env
RESEND_API_KEY=re_your_actual_api_key_here
RESEND_FROM_EMAIL=onboarding@resend.dev
ADMIN_NOTIFICATION_EMAIL=admin@example.com
RESEND_ENABLED=true
```

### Step 3: Restart the Service
```powershell
cd Backend
docker-compose restart booking-service
```

### Step 4: Verify Email Service is Enabled
Check the logs:
```powershell
docker logs booking-service --tail 20
```

You should see:
```
[EMAIL] Email service initialized (from: onboarding@resend.dev, admin: admin@example.com)
```

Instead of:
```
[EMAIL] Email service is DISABLED (RESEND_ENABLED=false or missing API key)
```

## Email Triggers

Once enabled, emails will be automatically sent for:

### User Emails
1. **Booking Created** - When a user creates a new booking
2. **Booking Confirmed** - When admin/staff confirms a booking
3. **Booking Cancelled** - When a booking is cancelled
4. **Booking Completed** - When a booking is marked as completed

### Admin Emails
1. **New Booking Request** - When a new booking needs approval
2. **Booking Cancelled** - When a user cancels their booking

## Testing the Feature

### 1. Test with Resend Test Mode
For testing, you can use Resend's test email: `onboarding@resend.dev`

### 2. Create a Test Booking
```bash
# Create a booking via API
POST http://localhost:8000/api/v1/bookings
Headers: Authorization: Bearer <your_token>
Body:
{
  "facility_id": 1,
  "date": "2025-12-01",
  "time_slot": "09:00 - 10:00",
  "notes": "Test booking"
}
```

### 3. Check Email Delivery
- User will receive "Booking Request Submitted" email
- Admin will receive "New Booking Request" email
- Check logs for email sending confirmation:
  ```
  [EMAIL] Email sent successfully: id=xxx, to=user@example.com
  ```

## Email Templates

The service includes built-in HTML email templates with:
- Responsive design (mobile-friendly)
- Professional styling with proper colors
- Booking details in table format
- Clear call-to-action messages

Custom templates can be added to `booking-service/templates/` directory:
- `booking_created.html`
- `booking_confirmed.html`
- `booking_cancelled.html`
- `booking_completed.html`
- `admin_new_booking.html`

## Important Notes

### Error Handling
- Email failures **DO NOT** block booking operations
- All errors are logged but don't affect user experience
- If Resend API is down, bookings continue to work normally

### Feature Flag
- Set `RESEND_ENABLED=false` to disable emails without code changes
- Useful for development/testing environments

### Rate Limits
- Resend free tier: 3,000 emails/month
- Production domains must be verified in Resend dashboard
- Test emails work immediately with `@resend.dev` addresses

## Troubleshooting

### Email service shows as DISABLED
- Check `RESEND_ENABLED=true` is set
- Verify `RESEND_API_KEY` is not empty
- Restart the service after env changes

### Emails not being sent
- Check logs for "[EMAIL]" entries
- Verify Resend API key is valid
- Check recipient email addresses are valid
- Verify you haven't exceeded Resend quota

### Template errors
- Built-in templates are used as fallbacks
- Check if custom template files exist in `templates/` directory
- Verify template syntax is valid Go HTML template

## Architecture

```
Booking Event → Handler → EmailService → Resend API → Email Delivered
                    ↓
              (async, non-blocking)
                    ↓
              Log success/failure
```

## Files Modified/Created

### New Files
- `models/email.go` - Email data structures
- `services/email_service.go` - Resend integration and email logic
- `templates/` - Directory for custom email templates (optional)

### Modified Files
- `handlers/booking.go` - Added email notifications
- `main.go` - Initialize EmailService
- `go.mod` - Added Resend SDK dependency
- `.env.example` - Added email configuration
- `docker-compose.yml` - Added email environment variables

## Next Steps (Optional Enhancements)

If you want to extend the feature:
1. Create custom HTML email templates
2. Add retry mechanism for failed emails
3. Implement email preferences (user opt-out)
4. Add reminder emails before booking time
5. Implement email analytics/tracking

## Support

For issues or questions:
- Check the logs: `docker logs booking-service`
- Review Resend documentation: [https://resend.com/docs](https://resend.com/docs)
- Check the main feature spec: `feature_email.md`

---
**Status**: ✅ Production Ready  
**Version**: 1.0  
**Date**: November 27, 2025
