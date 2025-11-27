#!/bin/bash

# Seed database with admin and test user

echo "🌱 Seeding database..."

cd auth-service

# Run the seed script
go run -ldflags="-X main.isSeed=true" main.go seed

echo "✅ Database seeding completed!"
