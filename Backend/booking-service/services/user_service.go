package services

import (
	"context"
	"fmt"
	"log"
	"os"
	"time"

	pb "github.com/ground-booking/proto"
	consulapi "github.com/hashicorp/consul/api"
	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
)

type UserService struct {
	client       pb.AuthServiceClient
	conn         *grpc.ClientConn
	consulClient *consulapi.Client
	JWTSecret    string
}

type User struct {
	ID    uint   `json:"id"`
	Name  string `json:"name"`
	Email string `json:"email"`
	Role  string `json:"role"`
}

func NewUserService(jwtSecret string) *UserService {
	// Initialize Consul client
	consulClient, err := createConsulClientForAuth()
	if err != nil {
		log.Printf("Warning: Failed to connect to Consul: %v", err)
	}

	// Discover and connect to auth service
	address := discoverAuthGRPC(consulClient)
	conn, err := grpc.Dial(address,
		grpc.WithTransportCredentials(insecure.NewCredentials()),
	)
	if err != nil {
		log.Printf("Warning: Failed to connect to auth service: %v", err)
		// Return service with nil client - will be handled in GetUserByID
		return &UserService{
			client:       nil,
			conn:         nil,
			consulClient: consulClient,
			JWTSecret:    jwtSecret,
		}
	}

	client := pb.NewAuthServiceClient(conn)
	log.Printf("Connected to auth service gRPC at %s", address)

	return &UserService{
		client:       client,
		conn:         conn,
		consulClient: consulClient,
		JWTSecret:    jwtSecret,
	}
}

func (s *UserService) GetUserByID(userID uint, authToken string) (*User, error) {
	if s.client == nil {
		return nil, fmt.Errorf("auth service client not initialized")
	}

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	req := &pb.GetUserRequest{
		Id: uint32(userID),
	}

	resp, err := s.client.GetUserByID(ctx, req)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch user: %w", err)
	}

	if !resp.Success {
		return nil, fmt.Errorf("auth service error: %s", resp.Message)
	}

	user := resp.User
	return &User{
		ID:    uint(user.Id),
		Name:  user.Name,
		Email: user.Email,
		Role:  user.Role,
	}, nil
}

func discoverAuthGRPC(consulClient *consulapi.Client) string {
	if consulClient != nil {
		services, _, err := consulClient.Health().Service("auth-service-grpc", "", true, nil)
		if err == nil && len(services) > 0 {
			service := services[0]
			return fmt.Sprintf("%s:%d", service.Service.Address, service.Service.Port)
		}
	}

	// Fallback to environment variable or Docker service name
	address := os.Getenv("AUTH_GRPC_URL")
	if address == "" {
		// Use Docker service name in containerized environment
		if os.Getenv("ENVIRONMENT") == "development" && os.Getenv("DB_HOST") == "postgres" {
			address = "auth-service:9081"
		} else {
			address = "localhost:9081"
		}
	}
	log.Printf("Using fallback auth gRPC address: %s", address)
	return address
}

func createConsulClientForAuth() (*consulapi.Client, error) {
	consulHost := os.Getenv("CONSUL_HOST")
	if consulHost == "" {
		consulHost = "localhost"
	}
	consulPort := os.Getenv("CONSUL_PORT")
	if consulPort == "" {
		consulPort = "8500"
	}

	config := consulapi.DefaultConfig()
	config.Address = fmt.Sprintf("%s:%s", consulHost, consulPort)

	client, err := consulapi.NewClient(config)
	if err != nil {
		return nil, err
	}

	// Test connection
	_, err = client.Agent().Self()
	if err != nil {
		return nil, err
	}

	return client, nil
}
