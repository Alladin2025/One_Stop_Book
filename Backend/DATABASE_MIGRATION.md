# Database Migration Guide

## Overview
This guide explains how to migrate your existing database to support the new schema without the `price_per_hour` field and with new fields (`college`, `open_time`, `close_time`, `status`).

---

## 🔄 Migration Steps

### Option 1: Automatic Migration (Using GORM AutoMigrate)

GORM will automatically handle the migration when you run the services:

1. **Ensure your Go services use the updated models**
2. **Run the facility-service:**
   ```bash
   cd Backend/facility-service
   go run main.go
   ```

GORM will:
- Add new columns: `college`, `open_time`, `close_time`, `status`
- Keep existing data intact
- **Note:** GORM doesn't automatically drop columns, so `price_per_hour` will remain but won't be used

### Option 2: Manual SQL Migration

If you want to remove the old `price_per_hour` column and ensure clean schema:

#### For PostgreSQL:

```sql
-- Add new columns to facilities table
ALTER TABLE facilities 
ADD COLUMN IF NOT EXISTS college VARCHAR(255),
ADD COLUMN IF NOT EXISTS open_time VARCHAR(10),
ADD COLUMN IF NOT EXISTS close_time VARCHAR(10),
ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Available';

-- Optional: Remove price_per_hour column
ALTER TABLE facilities DROP COLUMN IF EXISTS price_per_hour;

-- Update existing records with default times
UPDATE facilities 
SET open_time = '09:00', 
    close_time = '18:00',
    status = 'Available'
WHERE open_time IS NULL;

-- Add new columns to bookings table (remove price)
ALTER TABLE bookings DROP COLUMN IF EXISTS total_price;
```

#### For MySQL:

```sql
-- Add new columns to facilities table
ALTER TABLE facilities 
ADD COLUMN college VARCHAR(255),
ADD COLUMN open_time VARCHAR(10),
ADD COLUMN close_time VARCHAR(10),
ADD COLUMN status VARCHAR(50) DEFAULT 'Available';

-- Optional: Remove price_per_hour column
ALTER TABLE facilities DROP COLUMN price_per_hour;

-- Update existing records with default times
UPDATE facilities 
SET open_time = '09:00', 
    close_time = '18:00',
    status = 'Available'
WHERE open_time IS NULL;

-- Remove price from bookings
ALTER TABLE bookings DROP COLUMN total_price;
```

---

## 📊 Verify Migration

After migration, verify the schema:

### PostgreSQL:
```sql
\d facilities
\d bookings
```

### MySQL:
```sql
DESCRIBE facilities;
DESCRIBE bookings;
```

**Expected facilities columns:**
- id
- name
- type
- description
- capacity
- location
- **college** (new)
- **open_time** (new)
- **close_time** (new)
- image_url
- is_available
- **status** (new)
- features
- created_at
- updated_at
- deleted_at

**Expected bookings columns:**
- id
- user_id
- facility_id
- facility_name
- date
- time_slot
- status
- notes
- user_email
- user_name
- created_at
- updated_at
- deleted_at
- ~~total_price~~ (removed)

---

## 🔧 Rollback Instructions

If you need to rollback:

```sql
-- Add back price_per_hour to facilities
ALTER TABLE facilities ADD COLUMN price_per_hour FLOAT DEFAULT 0;

-- Add back total_price to bookings
ALTER TABLE bookings ADD COLUMN total_price FLOAT DEFAULT 0;

-- Remove new columns
ALTER TABLE facilities 
DROP COLUMN college,
DROP COLUMN open_time,
DROP COLUMN close_time,
DROP COLUMN status;
```

---

## 🎯 Post-Migration Checklist

- [ ] Verify all services start without errors
- [ ] Check that existing facilities are displayed correctly
- [ ] Test creating a new facility with new fields
- [ ] Test updating an existing facility
- [ ] Verify user booking page loads facilities
- [ ] Check that no price information is displayed anywhere
- [ ] Test creating a booking (should work without price)

---

## 💡 Important Notes

1. **Data Preservation:** All existing facility and booking data will be preserved
2. **Default Values:** New fields will have default values for existing records:
   - `college`: NULL (can be updated later)
   - `open_time`: '09:00' (recommended to update)
   - `close_time`: '18:00' (recommended to update)
   - `status`: 'Available'

3. **Backward Compatibility:** If you're running old code temporarily, it might look for `price_per_hour` - update all code before removing the column

4. **Testing Environment:** Always test migrations in a development/staging environment first

---

## 🚀 Quick Start (Recommended)

For the fastest migration, just run the services - GORM will handle it:

```bash
# Terminal 1 - Facility Service
cd Backend/facility-service
go mod download
go run main.go

# Terminal 2 - Booking Service  
cd Backend/booking-service
go mod download
go run main.go

# Terminal 3 - Auth Service
cd Backend/auth-service
go mod download
go run main.go

# Terminal 4 - API Gateway
cd Backend/api-gateway
go mod download
go run main.go
```

The services will auto-migrate the database on startup.

---

*For any issues, check the service logs for migration errors.*
