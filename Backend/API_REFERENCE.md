# API Endpoints Quick Reference

## Base URLs
- **API Gateway:** `http://localhost:8080/api/v1`
- **Auth Service:** `http://localhost:8081/api/v1`
- **Facility Service:** `http://localhost:8082/api/v1`
- **Booking Service:** `http://localhost:8083/api/v1`

## 🔑 Auth Service

| Method | Endpoint | Auth Required | Role | Description |
|--------|----------|---------------|------|-------------|
| POST | `/auth/register` | ❌ | - | Register new user |
| POST | `/auth/login` | ❌ | - | User login |
| GET | `/auth/profile` | ✅ | All | Get user profile |
| PUT | `/auth/profile` | ✅ | All | Update profile |
| GET | `/users` | ✅ | Admin | List all users |
| DELETE | `/users/:id` | ✅ | Admin | Delete user |

## 🏢 Facility Service

| Method | Endpoint | Auth Required | Role | Description |
|--------|----------|---------------|------|-------------|
| GET | `/facilities` | ❌ | - | List all facilities |
| GET | `/facilities/types` | ❌ | - | Get facility types |
| GET | `/facilities/:id` | ❌ | - | Get facility by ID |
| GET | `/facilities/:id/timeslots` | ❌ | - | Get time slots |
| POST | `/facilities` | ✅ | Admin/Staff | Create facility |
| PUT | `/facilities/:id` | ✅ | Admin/Staff | Update facility |
| DELETE | `/facilities/:id` | ✅ | Admin/Staff | Delete facility |

## 📅 Booking Service

| Method | Endpoint | Auth Required | Role | Description |
|--------|----------|---------------|------|-------------|
| POST | `/bookings` | ✅ | All | Create booking |
| GET | `/bookings` | ✅ | All | List bookings |
| GET | `/bookings/history` | ✅ | All | Get user history |
| GET | `/bookings/available-slots` | ✅ | All | Check availability |
| GET | `/bookings/:id` | ✅ | All | Get booking by ID |
| PUT | `/bookings/:id` | ✅ | Owner | Update booking |
| DELETE | `/bookings/:id` | ✅ | Owner/Admin | Cancel booking |
| PATCH | `/bookings/:id/status` | ✅ | Admin/Staff | Update status |

## 📋 Request Examples

### Register User
```bash
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "student"
  }'
```

### Login
```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Get Facilities
```bash
curl http://localhost:8080/api/v1/facilities
```

### Create Booking
```bash
curl -X POST http://localhost:8080/api/v1/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "facility_id": 1,
    "date": "2024-01-15",
    "time_slot": "09:00 - 10:00",
    "notes": "Team practice"
  }'
```

### Check Available Slots
```bash
curl "http://localhost:8080/api/v1/bookings/available-slots?facility_id=1&date=2024-01-15" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🎯 Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message"
}
```

## 🔐 Authentication

Include JWT token in header for protected routes:
```
Authorization: Bearer <your-jwt-token>
```

## 📊 Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error
