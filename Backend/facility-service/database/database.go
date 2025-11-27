package database

import (
	"facility-service/models"
	"fmt"
	"log"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

type Config struct {
	Host     string
	Port     string
	User     string
	Password string
	DBName   string
}

func Connect(config Config) error {
	dsn := fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%s sslmode=disable",
		config.Host, config.User, config.Password, config.DBName, config.Port)

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})

	if err != nil {
		return fmt.Errorf("failed to connect to database: %w", err)
	}

	DB = db
	log.Println("Database connection established")

	// Auto migrate models
	if err := DB.AutoMigrate(&models.Facility{}, &models.TimeSlot{}, &models.Maintenance{}); err != nil {
		return fmt.Errorf("failed to migrate database: %w", err)
	}

	log.Println("Database migration completed")

	// Seed initial data
	seedInitialData()

	return nil
}

func GetDB() *gorm.DB {
	return DB
}

func seedInitialData() {
	var count int64
	DB.Model(&models.Facility{}).Count(&count)

	if count == 0 {
		facilities := []models.Facility{
			{
				Name:        "Main Basketball Court",
				Type:        models.TypeBasketballCourt,
				Description: "Full-size professional basketball court with modern facilities",
				Capacity:    20,
				Location:    "Sports Complex, Building A",
				ImageURL:    "https://images.unsplash.com/photo-1546519638-68e109498ffc",
				IsAvailable: true,
				Features:    `["Indoor court", "Air conditioned", "Professional lighting", "Scoreboard"]`,
			},
			{
				Name:        "Main Football Ground",
				Type:        models.TypeFootballField,
				Description: "Regulation size football field with natural grass and professional facilities",
				Capacity:    50,
				Location:    "Outdoor Sports Area",
				ImageURL:    "https://images.unsplash.com/photo-1459865264687-595d652de67e",
				IsAvailable: true,
				Features:    `["Natural grass", "Floodlights", "Changing rooms", "Seating area"]`,
			},
			{
				Name:        "Practice Football Ground",
				Type:        models.TypeFootballField,
				Description: "Secondary football field for practice and training sessions",
				Capacity:    40,
				Location:    "Practice Field Area",
				ImageURL:    "https://images.unsplash.com/photo-1529900748604-07564a03e7a6",
				IsAvailable: true,
				Features:    `["Artificial turf", "Floodlights", "Goals", "Line marking"]`,
			},
			{
				Name:        "Indoor Futsal Court",
				Type:        models.TypeFootballField,
				Description: "Indoor futsal court for 5-a-side games",
				Capacity:    20,
				Location:    "Indoor Sports Hall",
				ImageURL:    "https://images.unsplash.com/photo-1575361204480-aadea25e6e68",
				IsAvailable: true,
				Features:    `["Indoor", "Air conditioned", "Futsal goals", "Wooden floor"]`,
			},
			{
				Name:        "Tennis Courts Complex",
				Type:        models.TypeTennisCourts,
				Description: "Four professional tennis courts with hard surface",
				Capacity:    16,
				Location:    "Sports Complex, East Wing",
				ImageURL:    "https://images.unsplash.com/photo-1554068865-24cecd4e34b8",
				IsAvailable: true,
				Features:    `["4 courts", "Hard surface", "Net", "Line marking"]`,
			},
			{
				Name:        "Olympic Swimming Pool",
				Type:        models.TypeSwimmingPool,
				Description: "50-meter Olympic size swimming pool",
				Capacity:    30,
				Location:    "Aquatic Center",
				ImageURL:    "https://images.unsplash.com/photo-1576610616656-d3aa5d1f4534",
				IsAvailable: true,
				Features:    `["50m length", "8 lanes", "Heated water", "Changing rooms", "Lockers"]`,
			},
			{
				Name:        "Badminton Courts",
				Type:        "Badminton Courts",
				Description: "Six indoor badminton courts with professional equipment",
				Capacity:    24,
				Location:    "Indoor Sports Hall",
				ImageURL:    "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea",
				IsAvailable: true,
				Features:    `["6 courts", "Indoor", "Professional nets", "Wooden floor", "Air conditioned"]`,
			},
			{
				Name:        "Volleyball Court",
				Type:        "Volleyball Court",
				Description: "Professional indoor volleyball court",
				Capacity:    24,
				Location:    "Sports Complex, Building B",
				ImageURL:    "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1",
				IsAvailable: true,
				Features:    `["Indoor", "Professional net", "Wooden floor", "Seating area"]`,
			},
			{
				Name:        "Cricket Ground",
				Type:        "Cricket Ground",
				Description: "Full-size cricket ground with turf wicket",
				Capacity:    60,
				Location:    "Main Sports Field",
				ImageURL:    "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e",
				IsAvailable: true,
				Features:    `["Turf wicket", "Natural grass", "Practice nets", "Pavilion"]`,
			},
			{
				Name:        "Multi-Purpose Sports Hall",
				Type:        "Multi-Purpose Hall",
				Description: "Large indoor sports hall for various activities",
				Capacity:    100,
				Location:    "Indoor Sports Complex",
				ImageURL:    "https://images.unsplash.com/photo-1534438327276-14e5300c3a48",
				IsAvailable: true,
				Features:    `["Large space", "Air conditioned", "Sound system", "Flexible layout"]`,
			},
		}

		DB.Create(&facilities)
		log.Println("Initial facilities seeded")
	}
}
