package main

import (
	"auth-service/database"
	grpcserver "auth-service/grpc"
	"auth-service/handlers"
	"auth-service/routes"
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
		// Register service with Consul
		serviceConfig := consul.GetServiceConfigFromEnv()
		if err := consulRegistry.RegisterService(serviceConfig); err != nil {
			log.Printf("Warning: Failed to register with Consul: %v", err)
		}

		// Setup graceful shutdown
		defer func() {
			if err := consulRegistry.DeregisterService(serviceConfig.ID); err != nil {
				log.Printf("Failed to deregister service: %v", err)
			}
		}()
	}

	// Initialize Gin for REST API
	if cfg.Environment == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	router := gin.Default()

	// Add middleware
	// CORS is handled by API Gateway
	router.Use(middleware.LoggingMiddleware())

	// Initialize handlers
	authHandler := &handlers.AuthHandler{
		JWTSecret:     cfg.JWTSecret,
		JWTExpiration: cfg.JWTExpiration,
	}

	// Setup routes
	routes.SetupRoutes(router, authHandler, cfg.JWTSecret)

	// Health check endpoint
	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status":  "healthy",
			"service": "auth-service",
		})
	})

	// Start REST server in goroutine
	go func() {
		log.Printf("Auth Service REST API starting on port %s", cfg.Port)
		if err := router.Run(":" + cfg.Port); err != nil {
			log.Fatalf("Failed to start REST server: %v", err)
		}
	}()

	// Start gRPC server
	grpcPort := os.Getenv("GRPC_PORT")
	if grpcPort == "" {
		grpcPort = "9081"
	}

	lis, err := net.Listen("tcp", ":"+grpcPort)
	if err != nil {
		log.Fatalf("Failed to listen on gRPC port: %v", err)
	}

	grpcServer := grpc.NewServer()
	authGRPCServer := grpcserver.NewAuthGRPCServer(cfg.JWTSecret, cfg.JWTExpiration)
	pb.RegisterAuthServiceServer(grpcServer, authGRPCServer)

	// Register health service
	healthServer := health.NewServer()
	healthpb.RegisterHealthServer(grpcServer, healthServer)
	healthServer.SetServingStatus("auth-service", healthpb.HealthCheckResponse_SERVING)

	log.Printf("Auth Service gRPC starting on port %s", grpcPort)

	// Handle graceful shutdown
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
