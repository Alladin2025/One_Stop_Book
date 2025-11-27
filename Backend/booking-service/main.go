package main

import (
	"booking-service/database"
	grpcserver "booking-service/grpc"
	"booking-service/handlers"
	"booking-service/routes"
	"booking-service/services"
	"log"
	"net"
	"os"
	"os/signal"
	"syscall"

	"github.com/gin-gonic/gin"
	pb "github.com/ground-booking/proto"
	"github.com/ground-booking/shared/config"
	"github.com/ground-booking/shared/consul"
	"github.com/ground-booking/shared/middleware"
	"google.golang.org/grpc"
	"google.golang.org/grpc/health"
	healthpb "google.golang.org/grpc/health/grpc_health_v1"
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

	// Initialize Consul
	consulRegistry, err := consul.NewServiceRegistry()
	if err != nil {
		log.Printf("Warning: Failed to connect to Consul: %v", err)
	} else {
		serviceConfig := consul.GetServiceConfigFromEnv()
		if err := consulRegistry.RegisterService(serviceConfig); err != nil {
			log.Printf("Warning: Failed to register with Consul: %v", err)
		}
		defer func() {
			if err := consulRegistry.DeregisterService(serviceConfig.ID); err != nil {
				log.Printf("Failed to deregister service: %v", err)
			}
		}()
	}

	// Initialize Gin
	if cfg.Environment == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	router := gin.Default()

	// Add middleware
	// CORS is handled by API Gateway
	router.Use(middleware.LoggingMiddleware())

	// Initialize services
	facilityService := services.NewFacilityService()
	userService := services.NewUserService(cfg.JWTSecret)
	emailService := services.NewEmailService()

	// Initialize handlers
	bookingHandler := &handlers.BookingHandler{
		FacilityService: facilityService,
		UserService:     userService,
		EmailService:    emailService,
	}

	calendarHandler := handlers.NewCalendarHandler(facilityService)

	// Setup routes
	routes.SetupRoutes(router, bookingHandler, calendarHandler, cfg.JWTSecret)

	// Health check endpoint
	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status":  "healthy",
			"service": "booking-service",
		})
	})

	// Start REST server in goroutine
	port := "8083"
	if cfg.Port != "" && cfg.Port != "8080" {
		port = cfg.Port
	}

	go func() {
		log.Printf("Booking Service REST API starting on port %s", port)
		if err := router.Run(":" + port); err != nil {
			log.Fatalf("Failed to start REST server: %v", err)
		}
	}()

	// Start gRPC server
	grpcPort := os.Getenv("GRPC_PORT")
	if grpcPort == "" {
		grpcPort = "9083"
	}

	lis, err := net.Listen("tcp", ":"+grpcPort)
	if err != nil {
		log.Fatalf("Failed to listen on gRPC port: %v", err)
	}

	grpcServer := grpc.NewServer()
	bookingGRPCServer := grpcserver.NewBookingGRPCServer()
	pb.RegisterBookingServiceServer(grpcServer, bookingGRPCServer)

	healthServer := health.NewServer()
	healthpb.RegisterHealthServer(grpcServer, healthServer)
	healthServer.SetServingStatus("booking-service", healthpb.HealthCheckResponse_SERVING)

	log.Printf("Booking Service gRPC starting on port %s", grpcPort)

	sigChan := make(chan os.Signal, 1)
	signal.Notify(sigChan, os.Interrupt, syscall.SIGTERM)

	go func() {
		<-sigChan
		log.Println("Shutting down gracefully...")
		grpcServer.GracefulStop()
	}()

	if err := grpcServer.Serve(lis); err != nil {
		log.Fatalf("Failed to serve gRPC: %v", err)
	}
}
