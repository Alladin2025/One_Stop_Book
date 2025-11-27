# Ground Booking Backend - Microservices Architecture

A comprehensive backend system built with Golang microservices for managing ground/facility bookings in educational institutions.

## 🏗️ Architecture Overview

The backend is structured as a **microservices architecture** with three independent services:

1. **Auth Service** (Port 8081) - User authentication, JWT tokens, and role-based access control
2. **Facility Service** (Port 8082) - Facility/ground management
3. **Booking Service** (Port 8083) - Booking creation, management, and history
4. **API Gateway** (Port 8080) - Single entry point for all API requests

### Architecture Diagram

```
┌─────────────┐
│   Frontend  │
│  (React)    │
└──────┬──────┘
       │
       │ HTTP Requests
       ▼
┌─────────────────────┐
│   API Gateway       │
│   (Port 8080)       │
└──────┬──────────────┘
       │
       ├──────────────┬──────────────┬──────────────┐
       ▼              ▼              ▼              ▼
┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
│   Auth   │  │Facility  │  │ Booking  │  │PostgreSQL│
│ Service  │  │ Service  │  │ Service  │  │ Database │
│  :8081   │  │  :8082   │  │  :8083   │  │  :5432   │
└────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘
     │             │              │              │
     └─────────────┴──────────────┴──────────────┘
                   Database Layer
```

## 📁 Project Structure

```
Backend/
├── shared/                      # Shared utilities and middleware
│   ├── config/
│   │   └── config.go           # Configuration management
│   ├── middleware/
│   │   ├── auth.go             # JWT authentication middleware
│   │   ├── cors.go             # CORS middleware
│   │   └── logging.go          # Request logging middleware
│   ├── utils/
│   │   ├── response.go         # Standard API responses
│   │   └── validator.go        # Input validation utilities
│   └── go.mod
│
├── auth-service/                # Authentication & User Management
│   ├── models/
│   │   └── user.go             # User model with password hashing
│   ├── database/
│   │   └── database.go         # Database connection
│   ├── handlers/
│   │   └── auth.go             # Auth endpoints (register, login, profile)
│   ├── routes/
│   │   └── routes.go           # Route definitions
│   ├── main.go                 # Service entry point
│   ├── go.mod
│   ├── Dockerfile
│   └── .env.example
│
├── facility-service/            # Facility Management
│   ├── models/
│   │   └── facility.go         # Facility and TimeSlot models
│   ├── database/
│   │   └── database.go         # Database with seed data
│   ├── handlers/
│   │   └── facility.go         # Facility CRUD operations
│   ├── routes/
│   │   └── routes.go           # Route definitions
│   ├── main.go
│   ├── go.mod
│   ├── Dockerfile
│   └── .env.example
│
├── booking-service/             # Booking Management
│   ├── models/
│   │   └── booking.go          # Booking model with conflict checking
│   ├── database/
│   │   └── database.go         # Database connection
│   ├── handlers/
│   │   └── booking.go          # Booking operations
│   ├── services/
│   │   ├── facility_service.go # Inter-service communication
│   │   └── user_service.go     # Inter-service communication
│   ├── routes/
│   │   └── routes.go           # Route definitions
│   ├── main.go
│   ├── go.mod
│   ├── Dockerfile
│   └── .env.example
│
├── api-gateway/                 # API Gateway
│   ├── main.go                 # Gateway with reverse proxy
│   ├── go.mod
│   ├── Dockerfile
│   └── .env.example
│
└── docker-compose.yml           # Docker orchestration
```

## 🚀 Getting Started

### Prerequisites

- Go 1.21 or higher
- PostgreSQL 15+
- Docker & Docker Compose (optional)

### Option 1: Running with Docker Compose (Recommended)

1. **Clone the repository**
   ```bash
   cd Backend
   ```

2. **Start all services**
   ```bash
   docker-compose up -d
   ```

3. **Check service health**
   ```bash
   # API Gateway
   curl http://localhost:8080/health
   
   # Auth Service
   curl http://localhost:8081/health
   
   # Facility Service
   curl http://localhost:8082/health
   
   # Booking Service
   curl http://localhost:8083/health
   ```

4. **View logs**
   ```bash
   docker-compose logs -f
   ```

5. **Stop all services**
   ```bash
   docker-compose down
   ```

### Option 2: Running Locally

1. **Set up PostgreSQL**
   ```bash
   # Create databases
   createdb ground_booking_auth
   createdb ground_booking_facility
   createdb ground_booking_booking
   ```

2. **Configure environment variables**
   ```bash
   # Copy example env files
   cp auth-service/.env.example auth-service/.env
   cp facility-service/.env.example facility-service/.env
   cp booking-service/.env.example booking-service/.env
   cp api-gateway/.env.example api-gateway/.env
   ```

3. **Install dependencies and run services**
   
   **Terminal 1 - Auth Service:**
   ```bash
   cd auth-service
   go mod download
   go run main.go
   ```
   
   **Terminal 2 - Facility Service:**
   ```bash
   cd facility-service
   go mod download
   go run main.go
   ```
   
   **Terminal 3 - Booking Service:**
   ```bash
   cd booking-service
   go mod download
   go run main.go
   ```
   
   **Terminal 4 - API Gateway:**
   ```bash
   cd api-gateway
   go mod download
   go run main.go
   ```

## 🔐 Authentication

The system uses **JWT (JSON Web Tokens)** for authentication:

1. Register or login to get a JWT token
2. Include the token in subsequent requests:
   ```
   Authorization: Bearer <your-jwt-token>
   ```

### User Roles

- **admin** - Full access to all resources
- **staff** - Can manage facilities and approve bookings
- **student** - Can view facilities and create bookings (default)

## 📚 API Documentation

### Base URL
- **Production:** `http://localhost:8080/api/v1`
- **Direct Service Access:** 
  - Auth: `http://localhost:8081/api/v1`
  - Facility: `http://localhost:8082/api/v1`
  - Booking: `http://localhost:8083/api/v1`

---

### 🔑 Auth Service Endpoints

#### Register User
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "is_active": true,
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

#### Login
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "student"
    }
  }
}
```

#### Get Profile
```http
GET /api/v1/auth/profile
Authorization: Bearer <token>
```

#### Update Profile
```http
PUT /api/v1/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Updated",
  "avatar_url": "https://example.com/avatar.jpg"
}
```

#### Get All Users (Admin Only)
```http
GET /api/v1/users
Authorization: Bearer <admin-token>
```

---

### 🏢 Facility Service Endpoints

#### Get All Facilities
```http
GET /api/v1/facilities
GET /api/v1/facilities?type=Basketball%20Court
GET /api/v1/facilities?available=true
```

**Response:**
```json
{
  "success": true,
  "message": "Facilities retrieved",
  "data": [
    {
      "id": 1,
      "name": "Main Basketball Court",
      "type": "Basketball Court",
      "description": "Full-size professional basketball court",
      "capacity": 20,
      "location": "Sports Complex, Building A",
      "image_url": "https://...",
      "is_available": true,
      "price_per_hour": 50.0,
      "features": "[\"Indoor court\", \"Air conditioned\"]"
    }
  ]
}
```

#### Get Facility by ID
```http
GET /api/v1/facilities/1
```

#### Get Facility Types
```http
GET /api/v1/facilities/types
```

**Response:**
```json
{
  "success": true,
  "message": "Facility types retrieved",
  "data": [
    "Basketball Court",
    "Football Field",
    "Tennis Courts",
    "Swimming Pool"
  ]
}
```

#### Create Facility (Admin/Staff Only)
```http
POST /api/v1/facilities
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "New Tennis Court",
  "type": "Tennis Courts",
  "description": "Professional tennis court",
  "capacity": 4,
  "location": "East Wing",
  "image_url": "https://...",
  "price_per_hour": 40.0,
  "features": "[\"Hard surface\", \"Floodlights\"]"
}
```

#### Update Facility (Admin/Staff Only)
```http
PUT /api/v1/facilities/1
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "Updated Name",
  "is_available": false,
  "price_per_hour": 60.0
}
```

#### Delete Facility (Admin/Staff Only)
```http
DELETE /api/v1/facilities/1
Authorization: Bearer <admin-token>
```

---

### 📅 Booking Service Endpoints

#### Create Booking
```http
POST /api/v1/bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "facility_id": 1,
  "date": "2024-01-15",
  "time_slot": "09:00 - 10:00",
  "notes": "Team practice session"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "id": 1,
    "user_id": 1,
    "user_name": "John Doe",
    "facility_id": 1,
    "facility_name": "Main Basketball Court",
    "date": "2024-01-15",
    "time_slot": "09:00 - 10:00",
    "status": "Pending",
    "total_price": 50.0,
    "notes": "Team practice session",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

#### Get All Bookings
```http
GET /api/v1/bookings
GET /api/v1/bookings?status=Confirmed
GET /api/v1/bookings?facility_id=1
GET /api/v1/bookings?date=2024-01-15
Authorization: Bearer <token>
```

#### Get Booking by ID
```http
GET /api/v1/bookings/1
Authorization: Bearer <token>
```

#### Get User Booking History
```http
GET /api/v1/bookings/history
GET /api/v1/bookings/history?limit=10
Authorization: Bearer <token>
```

#### Get Available Time Slots
```http
GET /api/v1/bookings/available-slots?facility_id=1&date=2024-01-15
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Available slots retrieved",
  "data": {
    "facility_id": "1",
    "date": "2024-01-15",
    "available_slots": [
      "08:00 - 09:00",
      "10:00 - 11:00",
      "14:00 - 15:00"
    ],
    "booked_slots": [
      "09:00 - 10:00",
      "11:00 - 12:00"
    ]
  }
}
```

#### Update Booking
```http
PUT /api/v1/bookings/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "date": "2024-01-16",
  "time_slot": "10:00 - 11:00",
  "notes": "Updated notes"
}
```

#### Cancel Booking
```http
DELETE /api/v1/bookings/1
Authorization: Bearer <token>
```

#### Update Booking Status (Admin/Staff Only)
```http
PATCH /api/v1/bookings/1/status
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "status": "Confirmed"
}
```

**Available Statuses:**
- `Pending` - Initial state
- `Confirmed` - Approved by admin/staff
- `Cancelled` - Cancelled by user or admin
- `Completed` - Past booking

---

## 🗄️ Database Schema

### Auth Service Database (`ground_booking_auth`)

**users table:**
```sql
id            SERIAL PRIMARY KEY
name          VARCHAR(255) NOT NULL
email         VARCHAR(255) UNIQUE NOT NULL
password      VARCHAR(255) NOT NULL
role          VARCHAR(20) DEFAULT 'student'
avatar_url    VARCHAR(500)
is_active     BOOLEAN DEFAULT true
created_at    TIMESTAMP
updated_at    TIMESTAMP
deleted_at    TIMESTAMP
```

### Facility Service Database (`ground_booking_facility`)

**facilities table:**
```sql
id            SERIAL PRIMARY KEY
name          VARCHAR(255) NOT NULL
type          VARCHAR(50) NOT NULL
description   TEXT
capacity      INTEGER DEFAULT 0
location      VARCHAR(255)
image_url     VARCHAR(500)
is_available  BOOLEAN DEFAULT true
price_per_hour DECIMAL(10,2) DEFAULT 0
features      TEXT
created_at    TIMESTAMP
updated_at    TIMESTAMP
deleted_at    TIMESTAMP
```

**time_slots table:**
```sql
id            SERIAL PRIMARY KEY
facility_id   INTEGER NOT NULL
start_time    VARCHAR(10) NOT NULL
end_time      VARCHAR(10) NOT NULL
day_of_week   INTEGER NOT NULL
is_active     BOOLEAN DEFAULT true
created_at    TIMESTAMP
updated_at    TIMESTAMP
deleted_at    TIMESTAMP
```

### Booking Service Database (`ground_booking_booking`)

**bookings table:**
```sql
id            SERIAL PRIMARY KEY
user_id       INTEGER NOT NULL
facility_id   INTEGER NOT NULL
facility_name VARCHAR(255)
user_name     VARCHAR(255)
user_email    VARCHAR(255)
date          VARCHAR(20) NOT NULL
time_slot     VARCHAR(30) NOT NULL
status        VARCHAR(20) DEFAULT 'Pending'
total_price   DECIMAL(10,2) DEFAULT 0
notes         TEXT
created_at    TIMESTAMP
updated_at    TIMESTAMP
deleted_at    TIMESTAMP
```

## 🔧 Configuration

### Environment Variables

Each service uses the following environment variables:

```env
# Server
PORT=8081                        # Service port

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=ground_booking

# JWT
JWT_SECRET=your-secret-key       # Change in production!
JWT_EXPIRATION=24                # Hours

# Environment
ENVIRONMENT=development          # development | production

# Service URLs (Booking Service only)
AUTH_SERVICE_URL=http://localhost:8081/api/v1
FACILITY_SERVICE_URL=http://localhost:8082/api/v1
```

## 🧪 Testing the API

### Using cURL

```bash
# Register a new user
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "test123",
    "role": "student"
  }'

# Login
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123"
  }'

# Get facilities
curl http://localhost:8080/api/v1/facilities

# Create booking (replace TOKEN with your JWT)
curl -X POST http://localhost:8080/api/v1/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "facility_id": 1,
    "date": "2024-01-15",
    "time_slot": "09:00 - 10:00"
  }'
```

## 🔒 Security Features

1. **JWT Authentication** - Secure token-based authentication
2. **Password Hashing** - bcrypt for password security
3. **Role-Based Access Control (RBAC)** - Fine-grained permissions
4. **CORS Protection** - Configurable CORS middleware
5. **Input Validation** - Request validation and sanitization
6. **SQL Injection Protection** - GORM ORM with parameterized queries

## 🚀 Deployment

### Production Considerations

1. **Change JWT Secret**: Use a strong, random secret
2. **Use HTTPS**: Enable TLS/SSL certificates
3. **Database Security**: Use strong passwords and restrict access
4. **Environment Variables**: Use secure secret management
5. **Rate Limiting**: Add rate limiting middleware
6. **Monitoring**: Implement logging and monitoring
7. **Backup**: Regular database backups

### Kubernetes Deployment (Optional)

Create Kubernetes manifests for each service and deploy to your cluster.

## 📝 Development

### Adding a New Endpoint

1. Define the model in `models/`
2. Create handler in `handlers/`
3. Add route in `routes/routes.go`
4. Update database migrations if needed

### Inter-Service Communication

Services communicate via HTTP REST APIs. The Booking Service includes examples of calling Auth and Facility services.

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find and kill process using port
lsof -ti:8080 | xargs kill -9
```

### Database Connection Issues
```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Test connection
psql -U postgres -h localhost
```

### Docker Issues
```bash
# Remove all containers and volumes
docker-compose down -v

# Rebuild images
docker-compose build --no-cache

# View container logs
docker-compose logs -f <service-name>
```

## 📄 License

This project is licensed under the MIT License.

## 👥 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

**Built with ❤️ using Golang, Gin, GORM, and PostgreSQL**
