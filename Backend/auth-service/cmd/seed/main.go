package main

import (
	"auth-service/database"
	"auth-service/models"
	"fmt"
	"log"

	"github.com/ground-booking/shared/config"
)

func main() {
	// Load configuration
	cfg := config.LoadConfig()

	// Connect to database
	dbConfig := database.Config{
		Host:     cfg.DBHost,
		Port:     cfg.DBPort,
		User:     cfg.DBUser,
		Password: cfg.DBPassword,
		DBName:   cfg.DBName,
	}

	if err := database.Connect(dbConfig); err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	db := database.GetDB()

	// Auto migrate the schema
	if err := db.AutoMigrate(&models.User{}); err != nil {
		log.Fatalf("Failed to migrate database: %v", err)
	}

	// Create admin user
	admin := models.User{
		Name:     "System Administrator",
		Email:    "admin@example.com",
		Password: "admin123",
		Role:     models.RoleAdmin,
		Phone:    "1234567890",
		Bio:      "System Administrator Account",
		IsActive: true,
	}

	// Check if admin already exists
	var existingAdmin models.User
	if err := db.Where("email = ?", admin.Email).First(&existingAdmin).Error; err == nil {
		fmt.Println(" Admin user already exists")
	} else {
		// Hash password
		if err := admin.HashPassword(); err != nil {
			log.Fatalf("Failed to hash admin password: %v", err)
		}

		// Create admin
		if err := db.Create(&admin).Error; err != nil {
			log.Fatalf("Failed to create admin user: %v", err)
		}
		fmt.Println(" Admin user created successfully")
		fmt.Println("   Email: admin@example.com")
		fmt.Println("   Password: admin123")
		fmt.Println("   Role: admin")
	}

	// Create test regular user
	testUser := models.User{
		Name:     "John Doe",
		Email:    "user@test.com",
		Password: "user123",
		Role:     models.RoleUser,
		Phone:    "9876543210",
		Bio:      "Test user account",
		IsActive: true,
	}

	// Check if test user already exists
	var existingUser models.User
	if err := db.Where("email = ?", testUser.Email).First(&existingUser).Error; err == nil {
		fmt.Println(" Test user already exists")
	} else {
		// Hash password
		if err := testUser.HashPassword(); err != nil {
			log.Fatalf("Failed to hash user password: %v", err)
		}

		// Create user
		if err := db.Create(&testUser).Error; err != nil {
			log.Fatalf("Failed to create test user: %v", err)
		}
		fmt.Println(" Test user created successfully")
		fmt.Println("   Email: user@test.com")
		fmt.Println("   Password: user123")
		fmt.Println("   Role: user")
	}

	fmt.Println("\n🎉 Database seeding completed!")
	fmt.Println("\n🔑 Login Credentials:")
	fmt.Println("   Admin - Email: admin@example.com, Password: admin123")
	fmt.Println("   User  - Email: user@test.com, Password: user123")
}
