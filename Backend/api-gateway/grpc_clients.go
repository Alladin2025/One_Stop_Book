package main

import (
	"context"
	"fmt"
	"log"
	"sync"
	"time"

	pb "github.com/ground-booking/proto"
	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
)

// GRPCClientManager manages gRPC client connections
type GRPCClientManager struct {
	registry       *ServiceRegistry
	authClient     pb.AuthServiceClient
	facilityClient pb.FacilityServiceClient
	bookingClient  pb.BookingServiceClient
	authConn       *grpc.ClientConn
	facilityConn   *grpc.ClientConn
	bookingConn    *grpc.ClientConn
	mu             sync.RWMutex
}

// NewGRPCClientManager creates a new gRPC client manager
func NewGRPCClientManager(registry *ServiceRegistry) (*GRPCClientManager, error) {
	manager := &GRPCClientManager{
		registry: registry,
	}

	// Initialize connections
	if err := manager.initializeConnections(); err != nil {
		return nil, err
	}

	// Start connection health checker
	go manager.healthCheckLoop()

	return manager, nil
}

// initializeConnections establishes gRPC connections to all services
func (m *GRPCClientManager) initializeConnections() error {
	var err error

	// Connect to Auth Service
	if err = m.connectAuthService(); err != nil {
		log.Printf("Warning: Failed to connect to auth service: %v", err)
	}

	// Connect to Facility Service
	if err = m.connectFacilityService(); err != nil {
		log.Printf("Warning: Failed to connect to facility service: %v", err)
	}

	// Connect to Booking Service
	if err = m.connectBookingService(); err != nil {
		log.Printf("Warning: Failed to connect to booking service: %v", err)
	}

	return nil
}

// connectAuthService establishes connection to auth service
func (m *GRPCClientManager) connectAuthService() error {
	m.mu.Lock()
	defer m.mu.Unlock()

	// Close existing connection if any
	if m.authConn != nil {
		m.authConn.Close()
	}

	// Discover gRPC endpoint
	address, err := m.discoverGRPCEndpoint("auth-service")
	if err != nil {
		return err
	}

	// Create connection
	conn, err := grpc.Dial(address,
		grpc.WithTransportCredentials(insecure.NewCredentials()),
		grpc.WithBlock(),
		grpc.WithTimeout(5*time.Second),
	)
	if err != nil {
		return fmt.Errorf("failed to connect to auth service: %w", err)
	}

	m.authConn = conn
	m.authClient = pb.NewAuthServiceClient(conn)
	log.Printf("Connected to auth-service gRPC at %s", address)

	return nil
}

// connectFacilityService establishes connection to facility service
func (m *GRPCClientManager) connectFacilityService() error {
	m.mu.Lock()
	defer m.mu.Unlock()

	// Close existing connection if any
	if m.facilityConn != nil {
		m.facilityConn.Close()
	}

	// Discover gRPC endpoint
	address, err := m.discoverGRPCEndpoint("facility-service")
	if err != nil {
		return err
	}

	// Create connection
	conn, err := grpc.Dial(address,
		grpc.WithTransportCredentials(insecure.NewCredentials()),
		grpc.WithBlock(),
		grpc.WithTimeout(5*time.Second),
	)
	if err != nil {
		return fmt.Errorf("failed to connect to facility service: %w", err)
	}

	m.facilityConn = conn
	m.facilityClient = pb.NewFacilityServiceClient(conn)
	log.Printf("Connected to facility-service gRPC at %s", address)

	return nil
}

// connectBookingService establishes connection to booking service
func (m *GRPCClientManager) connectBookingService() error {
	m.mu.Lock()
	defer m.mu.Unlock()

	// Close existing connection if any
	if m.bookingConn != nil {
		m.bookingConn.Close()
	}

	// Discover gRPC endpoint
	address, err := m.discoverGRPCEndpoint("booking-service")
	if err != nil {
		return err
	}

	// Create connection
	conn, err := grpc.Dial(address,
		grpc.WithTransportCredentials(insecure.NewCredentials()),
		grpc.WithBlock(),
		grpc.WithTimeout(5*time.Second),
	)
	if err != nil {
		return fmt.Errorf("failed to connect to booking service: %w", err)
	}

	m.bookingConn = conn
	m.bookingClient = pb.NewBookingServiceClient(conn)
	log.Printf("Connected to booking-service gRPC at %s", address)

	return nil
}

// discoverGRPCEndpoint finds the gRPC endpoint for a service
func (m *GRPCClientManager) discoverGRPCEndpoint(serviceName string) (string, error) {
	if m.registry.consulClient == nil {
		// Fallback to environment-based discovery
		return m.fallbackGRPCEndpoint(serviceName)
	}

	// Query Consul for gRPC service
	grpcServiceName := serviceName + "-grpc"
	services, _, err := m.registry.consulClient.Health().Service(grpcServiceName, "", true, nil)
	if err != nil {
		log.Printf("Error discovering gRPC service %s from Consul: %v", serviceName, err)
		return m.fallbackGRPCEndpoint(serviceName)
	}

	if len(services) == 0 {
		log.Printf("No healthy gRPC instances found for service: %s", serviceName)
		return m.fallbackGRPCEndpoint(serviceName)
	}

	// Use first healthy instance
	service := services[0]
	address := fmt.Sprintf("%s:%d", service.Service.Address, service.Service.Port)
	return address, nil
}

// fallbackGRPCEndpoint returns fallback gRPC endpoint
func (m *GRPCClientManager) fallbackGRPCEndpoint(serviceName string) (string, error) {
	var address string

	switch serviceName {
	case "auth-service":
		address = getEnv("AUTH_GRPC_URL", "localhost:9081")
	case "facility-service":
		address = getEnv("FACILITY_GRPC_URL", "localhost:9082")
	case "booking-service":
		address = getEnv("BOOKING_GRPC_URL", "localhost:9083")
	default:
		return "", fmt.Errorf("unknown service: %s", serviceName)
	}

	log.Printf("Using fallback gRPC endpoint for %s: %s", serviceName, address)
	return address, nil
}

// healthCheckLoop periodically checks and reconnects to services
func (m *GRPCClientManager) healthCheckLoop() {
	ticker := time.NewTicker(30 * time.Second)
	defer ticker.Stop()

	for range ticker.C {
		m.checkAndReconnect()
	}
}

// checkAndReconnect checks connection health and reconnects if needed
func (m *GRPCClientManager) checkAndReconnect() {
	// Check auth service
	if m.authConn == nil || m.authConn.GetState().String() != "READY" {
		log.Printf("Auth service connection unhealthy, reconnecting...")
		if err := m.connectAuthService(); err != nil {
			log.Printf("Failed to reconnect to auth service: %v", err)
		}
	}

	// Check facility service
	if m.facilityConn == nil || m.facilityConn.GetState().String() != "READY" {
		log.Printf("Facility service connection unhealthy, reconnecting...")
		if err := m.connectFacilityService(); err != nil {
			log.Printf("Failed to reconnect to facility service: %v", err)
		}
	}

	// Check booking service
	if m.bookingConn == nil || m.bookingConn.GetState().String() != "READY" {
		log.Printf("Booking service connection unhealthy, reconnecting...")
		if err := m.connectBookingService(); err != nil {
			log.Printf("Failed to reconnect to booking service: %v", err)
		}
	}
}

// GetAuthClient returns the auth service client
func (m *GRPCClientManager) GetAuthClient() pb.AuthServiceClient {
	m.mu.RLock()
	defer m.mu.RUnlock()
	return m.authClient
}

// GetFacilityClient returns the facility service client
func (m *GRPCClientManager) GetFacilityClient() pb.FacilityServiceClient {
	m.mu.RLock()
	defer m.mu.RUnlock()
	return m.facilityClient
}

// GetBookingClient returns the booking service client
func (m *GRPCClientManager) GetBookingClient() pb.BookingServiceClient {
	m.mu.RLock()
	defer m.mu.RUnlock()
	return m.bookingClient
}

// Close closes all gRPC connections
func (m *GRPCClientManager) Close() {
	m.mu.Lock()
	defer m.mu.Unlock()

	if m.authConn != nil {
		m.authConn.Close()
	}
	if m.facilityConn != nil {
		m.facilityConn.Close()
	}
	if m.bookingConn != nil {
		m.bookingConn.Close()
	}

	log.Println("All gRPC connections closed")
}

// Helper function to create context with timeout
func createContextWithTimeout() (context.Context, context.CancelFunc) {
	return context.WithTimeout(context.Background(), 10*time.Second)
}
