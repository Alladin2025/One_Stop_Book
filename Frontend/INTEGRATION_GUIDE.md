# Frontend Backend Integration Guide

## ✅ Backend Integration Complete!

Your React frontend is now configured to communicate with the Golang microservices backend.

## 📁 New Files Created

### Configuration
- **`src/config/api.ts`** - API configuration and endpoints
- **`.env`** - Environment variables (API base URL)
- **`.env.example`** - Example environment file

### Services
- **`src/services/authService.ts`** - Authentication API calls
- **`src/services/facilityService.ts`** - Facility management API calls
- **`src/services/bookingService.ts`** - Booking management API calls

## 🔧 API Configuration

The API base URL is configured in `.env`:
```
REACT_APP_API_BASE_URL=http://localhost:8000/api/v1
```

This connects to your API Gateway running on port 8000.

## 📡 Available Services

### 1. Auth Service

```typescript
import authService from './services/authService';

// Register a new user
const result = await authService.register({
  name: 'John Doe',
  email: 'john@example.com',
  password: 'password123',
  role: 'student' // optional: 'admin', 'staff', or 'student'
});

// Login
const loginResult = await authService.login({
  email: 'john@example.com',
  password: 'password123'
});

// Get user profile
const profile = await authService.getProfile();

// Update profile
const updateResult = await authService.updateProfile({
  name: 'John Updated'
});

// Logout
authService.logout();

// Check if authenticated
const isAuth = authService.isAuthenticated();
```

### 2. Facility Service

```typescript
import facilityService from './services/facilityService';

// Get all facilities
const facilities = await facilityService.getAllFacilities();

// Get facilities with filters
const filtered = await facilityService.getAllFacilities({
  type: 'Basketball Court',
  available: true
});

// Get a specific facility
const facility = await facilityService.getFacility('facility-id');

// Create facility (Admin only)
const newFacility = await facilityService.createFacility({
  name: 'New Basketball Court',
  type: 'Basketball Court',
  description: 'Indoor court',
  capacity: 20,
  location: 'Building A',
  price_per_hour: 50,
  is_available: true
});

// Update facility (Admin only)
const updated = await facilityService.updateFacility('facility-id', {
  price_per_hour: 60
});

// Delete facility (Admin only)
const deleted = await facilityService.deleteFacility('facility-id');

// Get time slots for a facility
const slots = await facilityService.getTimeSlots('facility-id', '2025-11-26');
```

### 3. Booking Service

```typescript
import bookingService from './services/bookingService';

// Get all bookings
const bookings = await bookingService.getAllBookings();

// Get bookings with filters
const filtered = await bookingService.getAllBookings({
  status: 'Confirmed',
  facility_id: 'facility-id'
});

// Get a specific booking
const booking = await bookingService.getBooking('booking-id');

// Create a booking
const newBooking = await bookingService.createBooking({
  facility_id: 'facility-id',
  booking_date: '2025-11-26',
  start_time: '09:00',
  end_time: '11:00',
  notes: 'Team practice'
});

// Update a booking
const updated = await bookingService.updateBooking('booking-id', {
  notes: 'Updated notes'
});

// Cancel a booking
const cancelled = await bookingService.cancelBooking('booking-id');

// Get booking history
const history = await bookingService.getBookingHistory();

// Get available time slots
const availableSlots = await bookingService.getAvailableSlots(
  'facility-id',
  '2025-11-26'
);

// Update booking status (Admin/Staff only)
const statusUpdate = await bookingService.updateBookingStatus(
  'booking-id',
  'Confirmed'
);
```

## 🔐 Authentication Flow

The authentication is handled automatically:

1. When a user logs in or registers, the JWT token is stored in `localStorage`
2. All subsequent API calls automatically include the token in the `Authorization` header
3. The token is removed when the user logs out

## 🎯 Example: Update Login Page

Here's how to integrate the login functionality:

```typescript
import React, { useState } from 'react';
import authService from '../services/authService';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await authService.login({ email, password });
      
      if (result.success) {
        // Login successful - redirect to home
        window.location.href = '/';
      } else {
        setError(result.message || 'Login failed');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}
      
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
};
```

## 🎯 Example: Fetch and Display Facilities

```typescript
import React, { useState, useEffect } from 'react';
import facilityService, { Facility } from '../services/facilityService';

const FacilitiesPage: React.FC = () => {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFacilities = async () => {
      const result = await facilityService.getAllFacilities({ available: true });
      
      if (result.success && Array.isArray(result.data)) {
        setFacilities(result.data);
      }
      
      setLoading(false);
    };

    fetchFacilities();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1>Available Facilities</h1>
      {facilities.map((facility) => (
        <div key={facility.id}>
          <h2>{facility.name}</h2>
          <p>{facility.description}</p>
          <p>Capacity: {facility.capacity}</p>
          <p>Price: ${facility.price_per_hour}/hour</p>
          <p>Location: {facility.location}</p>
        </div>
      ))}
    </div>
  );
};
```

## 🚀 Running the Application

1. **Make sure the backend is running:**
   ```bash
   cd Backend
   docker-compose up -d
   ```

2. **Start the frontend:**
   ```bash
   cd Frontend
   npm install  # if you haven't already
   npm start
   ```

3. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API Gateway: http://localhost:8000

## 🔍 Testing the Integration

### Using the Browser Console

Open your browser console and test the APIs:

```javascript
// Test facilities endpoint
fetch('http://localhost:8000/api/v1/facilities')
  .then(res => res.json())
  .then(data => console.log(data));

// Test register
fetch('http://localhost:8000/api/v1/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'Test User',
    email: 'test@example.com',
    password: 'test123'
  })
})
  .then(res => res.json())
  .then(data => console.log(data));
```

### Using cURL

```bash
# Test facilities endpoint
curl http://localhost:8000/api/v1/facilities

# Test register
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"test123"}'

# Test login
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

## 📝 Response Format

All API responses follow this format:

```typescript
{
  success: boolean;
  message: string;
  data?: any;  // Contains the actual data (user, facility, booking, etc.)
}
```

### Success Response Example:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "123",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "student"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Error Response Example:
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

## 🔒 CORS Configuration

The backend is already configured to allow requests from your frontend:
- Allowed Origins: `http://localhost:3000`, `http://localhost:3001`
- Allowed Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
- Allowed Headers: Content-Type, Authorization

## 🛠️ Troubleshooting

### Issue: "Network error. Please check your connection."

**Solution:**
1. Verify backend is running: `docker-compose ps`
2. Check backend logs: `docker-compose logs api-gateway`
3. Test backend directly: `curl http://localhost:8000/api/v1/facilities`

### Issue: "401 Unauthorized"

**Solution:**
1. Make sure you're logged in
2. Check if token exists: `localStorage.getItem('auth_token')`
3. Try logging in again

### Issue: CORS errors in browser console

**Solution:**
1. Verify frontend is running on `http://localhost:3000`
2. Check backend CORS configuration
3. Restart both frontend and backend

## 📦 TypeScript Types

All services include TypeScript interfaces for type safety:

```typescript
// User type
interface User {
  id?: string;
  name: string;
  email: string;
  role?: string;
  avatarUrl?: string;
}

// Facility type
interface Facility {
  id: string;
  name: string;
  type: string;
  description: string;
  capacity: number;
  location: string;
  price_per_hour: number;
  is_available: boolean;
  features?: string[];
  image_url?: string;
}

// Booking type
interface Booking {
  id: string;
  user_id: string;
  facility_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
  total_price?: number;
  notes?: string;
}
```

## 🎉 Next Steps

1. ✅ Update your page components to use the API services
2. ✅ Add error handling and loading states
3. ✅ Implement user authentication flow
4. ✅ Add booking creation and management
5. ✅ Display facilities and booking history

## 📚 Additional Resources

- Backend API Documentation: `Backend/API_REFERENCE.md`
- Backend Architecture: `Backend/README.md`
- Deployment Guide: `Backend/DEPLOYMENT.md`

---

**Integration Complete!** Your frontend is now ready to communicate with the backend microservices. 🚀
