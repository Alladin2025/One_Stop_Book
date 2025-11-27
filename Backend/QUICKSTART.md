# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Start the Services

```bash
cd Backend
docker-compose up -d
```

Wait about 30 seconds for all services to start.

### Step 2: Verify Services are Running

```bash
# Check API Gateway
curl http://localhost:8080/health

# Should return: {"status":"healthy","service":"api-gateway"}
```

### Step 3: Register a User

```bash
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "test123"
  }'
```

### Step 4: Login and Get Token

```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "test123"
  }'
```

Copy the `token` from the response. You'll need it for authenticated requests.

### Step 5: View Available Facilities

```bash
curl http://localhost:8080/api/v1/facilities
```

### Step 6: Create a Booking

Replace `YOUR_TOKEN` with the token from Step 4:

```bash
curl -X POST http://localhost:8080/api/v1/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "facility_id": 1,
    "date": "2024-02-01",
    "time_slot": "09:00 - 10:00",
    "notes": "Morning practice"
  }'
```

### Step 7: View Your Bookings

```bash
curl http://localhost:8080/api/v1/bookings/history \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🎉 Success!

You now have a fully functional booking system running!

## 📱 Connect Your Frontend

Update your frontend's API base URL to:
```
http://localhost:8080/api/v1
```

## 🛑 Stop the Services

```bash
docker-compose down
```

## 📚 Next Steps

- Read [API_REFERENCE.md](./API_REFERENCE.md) for complete API documentation
- Read [README.md](./README.md) for detailed architecture information
- Explore the code in each service directory

## 🔧 Common Issues

**Port already in use?**
```bash
# Change port in docker-compose.yml
# Or stop the conflicting service
```

**Database connection failed?**
```bash
# Wait 30 seconds and try again
# Or check logs: docker-compose logs postgres
```

**Need to reset everything?**
```bash
docker-compose down -v  # Removes all data
docker-compose up -d    # Fresh start
```
