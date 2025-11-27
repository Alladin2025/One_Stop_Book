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

type FacilityService struct {
	client       pb.FacilityServiceClient
	conn         *grpc.ClientConn
	consulClient *consulapi.Client
}

type Facility struct {
	ID          uint   `json:"id"`
	Name        string `json:"name"`
	Type        string `json:"type"`
	Location    string `json:"location"`
	College     string `json:"college"`
	OpenTime    string `json:"open_time"`
	CloseTime   string `json:"close_time"`
	ImageURL    string `json:"image_url"`
	Description string `json:"description"`
	IsAvailable bool   `json:"is_available"`
	Status      string `json:"status"`
}

func NewFacilityService() *FacilityService {
	// Initialize Consul client
	consulClient, err := createConsulClient()
	if err != nil {
		log.Printf("Warning: Failed to connect to Consul: %v", err)
	}

	// Discover and connect to facility service
	address := discoverFacilityGRPC(consulClient)
	conn, err := grpc.Dial(address,
		grpc.WithTransportCredentials(insecure.NewCredentials()),
	)
	if err != nil {
		log.Printf("Warning: Failed to connect to facility service: %v", err)
		// Return service with nil client - will be handled in GetFacilityByID
		return &FacilityService{
			client:       nil,
			conn:         nil,
			consulClient: consulClient,
		}
	}

	client := pb.NewFacilityServiceClient(conn)
	log.Printf("Connected to facility service gRPC at %s", address)

	return &FacilityService{
		client:       client,
		conn:         conn,
		consulClient: consulClient,
	}
}

func (s *FacilityService) GetFacilityByID(facilityID uint) (*Facility, error) {
	if s.client == nil {
		return nil, fmt.Errorf("facility service client not initialized")
	}

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	req := &pb.GetFacilityRequest{
		Id: uint32(facilityID),
	}

	resp, err := s.client.GetFacility(ctx, req)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch facility: %w", err)
	}

	if !resp.Success {
		return nil, fmt.Errorf("facility service error: %s", resp.Message)
	}

	facility := resp.Facility
	return &Facility{
		ID:          uint(facility.Id),
		Name:        facility.Name,
		Type:        facility.Type,
		Location:    facility.Location,
		College:     facility.College,
		OpenTime:    facility.OpenTime,
		CloseTime:   facility.CloseTime,
		ImageURL:    facility.ImageUrl,
		Description: facility.Description,
		IsAvailable: facility.IsAvailable,
		Status:      facility.Status,
	}, nil
}

func discoverFacilityGRPC(consulClient *consulapi.Client) string {
	if consulClient != nil {
		services, _, err := consulClient.Health().Service("facility-service-grpc", "", true, nil)
		if err == nil && len(services) > 0 {
			service := services[0]
			return fmt.Sprintf("%s:%d", service.Service.Address, service.Service.Port)
		}
	}

	// Fallback to environment variable or Docker service name
	address := os.Getenv("FACILITY_GRPC_URL")
	if address == "" {
		// Use Docker service name in containerized environment
		if os.Getenv("ENVIRONMENT") == "development" && os.Getenv("DB_HOST") == "postgres" {
			address = "facility-service:9082"
		} else {
			address = "localhost:9082"
		}
	}
	log.Printf("Using fallback facility gRPC address: %s", address)
	return address
}

func createConsulClient() (*consulapi.Client, error) {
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
