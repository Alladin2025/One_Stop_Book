# Command Reference Guide

Quick reference for common commands and operations.

## 🚀 Starting & Stopping

### Start All Services
```bash
cd Backend
docker-compose up -d
```

### Start with Logs
```bash
docker-compose up
```

### Stop All Services
```bash
docker-compose down
```

### Stop and Remove Volumes (Reset Everything)
```bash
docker-compose down -v
```

### Restart Services
```bash
docker-compose restart
```

### Restart Specific Service
```bash
docker-compose restart auth-service
```

## 📊 Monitoring

### View All Logs
```bash
docker-compose logs -f
```

### View Specific Service Logs
```bash
docker-compose logs -f auth-service
docker-compose logs -f facility-service
docker-compose logs -f booking-service
docker-compose logs -f api-gateway
```

### Check Service Status
```bash
docker-compose ps
```

### Health Checks
```bash
curl http://localhost:8080/health  # API Gateway
curl http://localhost:8081/health  # Auth Service
curl http://localhost:8082/health  # Facility Service
curl http://localhost:8083/health  # Booking Service
```

## 🗄️ Database

### Access PostgreSQL
```bash
docker-compose exec postgres psql -U postgres
```

### List Databases
```sql
\l
```

### Connect to Specific Database
```sql
\c ground_booking_auth
\c ground_booking_facility
\c ground_booking_booking
```

### List Tables
```sql
\dt
```

### Query Users
```sql
SELECT * FROM users;
```

### Query Facilities
```sql
SELECT * FROM facilities;
```

### Query Bookings
```sql
SELECT * FROM bookings;
```

### Backup Database
```bash
docker-compose exec postgres pg_dump -U postgres ground_booking > backup.sql
```

### Restore Database
```bash
docker-compose exec -T postgres psql -U postgres ground_booking < backup.sql
```

## 🔧 Development

### Rebuild Services
```bash
docker-compose build
```

### Rebuild Specific Service
```bash
docker-compose build auth-service
```

### Rebuild Without Cache
```bash
docker-compose build --no-cache
```

### Run Service Locally (without Docker)
```bash
# Terminal 1 - Start PostgreSQL
docker-compose up postgres

# Terminal 2 - Auth Service
cd auth-service
cp .env.example .env
go mod download
go run main.go

# Terminal 3 - Facility Service
cd facility-service
cp .env.example .env
go mod download
go run main.go

# Terminal 4 - Booking Service
cd booking-service
cp .env.example .env
go mod download
go run main.go

# Terminal 5 - API Gateway
cd api-gateway
cp .env.example .env
go mod download
go run main.go
```

### Install Go Dependencies
```bash
cd auth-service && go mod download
cd facility-service && go mod download
cd booking-service && go mod download
cd api-gateway && go mod download
```

## 🧪 Testing

### Register User
```bash
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "test123",
    "role": "student"
  }'
```

### Login
```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123"
  }'
```

### Get Profile (with token)
```bash
TOKEN="your-jwt-token-here"
curl http://localhost:8080/api/v1/auth/profile \
  -H "Authorization: Bearer $TOKEN"
```

### List Facilities
```bash
curl http://localhost:8080/api/v1/facilities
```

### Get Facility by ID
```bash
curl http://localhost:8080/api/v1/facilities/1
```

### Create Booking
```bash
TOKEN="your-jwt-token-here"
curl -X POST http://localhost:8080/api/v1/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "facility_id": 1,
    "date": "2024-02-15",
    "time_slot": "09:00 - 10:00",
    "notes": "Team practice"
  }'
```

### Get Booking History
```bash
TOKEN="your-jwt-token-here"
curl http://localhost:8080/api/v1/bookings/history \
  -H "Authorization: Bearer $TOKEN"
```

### Check Available Slots
```bash
TOKEN="your-jwt-token-here"
curl "http://localhost:8080/api/v1/bookings/available-slots?facility_id=1&date=2024-02-15" \
  -H "Authorization: Bearer $TOKEN"
```

### Cancel Booking
```bash
TOKEN="your-jwt-token-here"
curl -X DELETE http://localhost:8080/api/v1/bookings/1 \
  -H "Authorization: Bearer $TOKEN"
```

## 🐛 Debugging

### Execute Command in Container
```bash
docker-compose exec auth-service sh
docker-compose exec postgres sh
```

### View Container Resources
```bash
docker stats
```

### Inspect Container
```bash
docker inspect <container-name>
```

### View Environment Variables
```bash
docker-compose exec auth-service env
```

### Check Network
```bash
docker network ls
docker network inspect ground_booking_network
```

## 🧹 Cleanup

### Remove Stopped Containers
```bash
docker-compose rm
```

### Remove All Containers
```bash
docker-compose down
```

### Remove Volumes
```bash
docker-compose down -v
```

### Remove Images
```bash
docker rmi auth-service facility-service booking-service api-gateway
```

### Full Cleanup
```bash
docker-compose down -v --rmi all
```

## 🔍 Useful Docker Commands

### List Running Containers
```bash
docker ps
```

### List All Containers
```bash
docker ps -a
```

### List Images
```bash
docker images
```

### List Volumes
```bash
docker volume ls
```

### Remove Unused Resources
```bash
docker system prune -a
```

## 📝 Quick Tips

### Set Alias for Docker Compose
```bash
# Add to ~/.bashrc or ~/.zshrc
alias dc='docker-compose'
alias dcup='docker-compose up -d'
alias dcdown='docker-compose down'
alias dclogs='docker-compose logs -f'
```

### Watch Logs in Real-Time
```bash
watch -n 1 'docker-compose ps'
```

### Quick Health Check All Services
```bash
for port in 8080 8081 8082 8083; do
  echo "Port $port: $(curl -s http://localhost:$port/health | jq -r .status)"
done
```

### Get JWT Token from Login Response
```bash
TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}' \
  | jq -r '.data.token')

echo $TOKEN
```

### Use Token in Subsequent Requests
```bash
curl http://localhost:8080/api/v1/auth/profile \
  -H "Authorization: Bearer $TOKEN"
```

## 🎯 Production Commands

### Build for Production
```bash
docker-compose -f docker-compose.prod.yml build
```

### Deploy to Production
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### View Production Logs
```bash
docker-compose -f docker-compose.prod.yml logs -f
```

### Scale Services
```bash
docker-compose up -d --scale booking-service=3
```

## 📊 Performance Monitoring

### Check Resource Usage
```bash
docker stats --no-stream
```

### Check Disk Usage
```bash
docker system df
```

### Monitor Specific Container
```bash
docker stats <container-name>
```

---

**Need more help?** Check the main [README.md](./README.md) for detailed documentation.
