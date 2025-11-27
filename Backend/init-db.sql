-- Create databases for each microservice
CREATE DATABASE IF NOT EXISTS ground_booking_auth;
CREATE DATABASE IF NOT EXISTS ground_booking_facility;
CREATE DATABASE IF NOT EXISTS ground_booking_booking;

-- Grant all privileges
GRANT ALL PRIVILEGES ON DATABASE ground_booking_auth TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ground_booking_facility TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ground_booking_booking TO postgres;
