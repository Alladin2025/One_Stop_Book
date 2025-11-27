package consul

import (
	"fmt"
	"log"
	"os"
	"strconv"

	consulapi "github.com/hashicorp/consul/api"
)

type ServiceRegistry struct {
	client *consulapi.Client
}

type ServiceConfig struct {
	ID       string
	Name     string
	Port     int
	GRPCPort int
	Tags     []string
}

// NewServiceRegistry creates a new Consul client
func NewServiceRegistry() (*ServiceRegistry, error) {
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
		return nil, fmt.Errorf("failed to create consul client: %w", err)
	}

	return &ServiceRegistry{client: client}, nil
}

// RegisterService registers a service with Consul
func (sr *ServiceRegistry) RegisterService(config ServiceConfig) error {
	// Get service IP (use container name in Docker, localhost otherwise)
	serviceIP := os.Getenv("SERVICE_IP")
	if serviceIP == "" {
		// In Docker, use the actual hostname (container name) for service-to-service communication
		hostname, err := os.Hostname()
		if err != nil {
			log.Printf("Warning: failed to get hostname, using service ID: %v", err)
			serviceIP = config.ID
		} else {
			serviceIP = hostname
		}
	}

	// Register REST API
	restRegistration := &consulapi.AgentServiceRegistration{
		ID:      config.ID,
		Name:    config.Name,
		Port:    config.Port,
		Address: serviceIP,
		Tags:    append(config.Tags, "rest"),
		Check: &consulapi.AgentServiceCheck{
			HTTP:                           fmt.Sprintf("http://%s:%d/health", serviceIP, config.Port),
			Interval:                       "10s",
			Timeout:                        "5s",
			DeregisterCriticalServiceAfter: "30s",
		},
	}

	if err := sr.client.Agent().ServiceRegister(restRegistration); err != nil {
		return fmt.Errorf("failed to register REST service: %w", err)
	}

	log.Printf("Registered REST service: %s (ID: %s) at %s:%d", config.Name, config.ID, serviceIP, config.Port)

	// Register gRPC service
	if config.GRPCPort > 0 {
		grpcRegistration := &consulapi.AgentServiceRegistration{
			ID:      config.ID + "-grpc",
			Name:    config.Name + "-grpc",
			Port:    config.GRPCPort,
			Address: serviceIP,
			Tags:    append(config.Tags, "grpc"),
			Check: &consulapi.AgentServiceCheck{
				GRPC:                           fmt.Sprintf("%s:%d", serviceIP, config.GRPCPort),
				Interval:                       "10s",
				Timeout:                        "5s",
				DeregisterCriticalServiceAfter: "30s",
			},
		}

		if err := sr.client.Agent().ServiceRegister(grpcRegistration); err != nil {
			return fmt.Errorf("failed to register gRPC service: %w", err)
		}

		log.Printf("Registered gRPC service: %s-grpc (ID: %s-grpc) at %s:%d", config.Name, config.ID, serviceIP, config.GRPCPort)
	}

	return nil
}

// DeregisterService removes a service from Consul
func (sr *ServiceRegistry) DeregisterService(serviceID string) error {
	if err := sr.client.Agent().ServiceDeregister(serviceID); err != nil {
		return fmt.Errorf("failed to deregister REST service: %w", err)
	}

	// Also deregister gRPC service
	if err := sr.client.Agent().ServiceDeregister(serviceID + "-grpc"); err != nil {
		log.Printf("Warning: failed to deregister gRPC service: %v", err)
	}

	log.Printf("Deregistered service: %s", serviceID)
	return nil
}

// DiscoverService finds a healthy service instance
func (sr *ServiceRegistry) DiscoverService(serviceName string) (string, int, error) {
	services, _, err := sr.client.Health().Service(serviceName, "", true, nil)
	if err != nil {
		return "", 0, fmt.Errorf("failed to discover service: %w", err)
	}

	if len(services) == 0 {
		return "", 0, fmt.Errorf("no healthy instances found for service: %s", serviceName)
	}

	// Return first healthy instance
	service := services[0]
	return service.Service.Address, service.Service.Port, nil
}

// DiscoverGRPCService finds a healthy gRPC service instance
func (sr *ServiceRegistry) DiscoverGRPCService(serviceName string) (string, error) {
	grpcServiceName := serviceName + "-grpc"
	services, _, err := sr.client.Health().Service(grpcServiceName, "", true, nil)
	if err != nil {
		return "", fmt.Errorf("failed to discover gRPC service: %w", err)
	}

	if len(services) == 0 {
		return "", fmt.Errorf("no healthy gRPC instances found for service: %s", serviceName)
	}

	// Return first healthy instance
	service := services[0]
	return fmt.Sprintf("%s:%d", service.Service.Address, service.Service.Port), nil
}

// GetServiceConfigFromEnv extracts service configuration from environment variables
func GetServiceConfigFromEnv() ServiceConfig {
	port, _ := strconv.Atoi(os.Getenv("PORT"))
	grpcPort, _ := strconv.Atoi(os.Getenv("GRPC_PORT"))

	return ServiceConfig{
		ID:       os.Getenv("SERVICE_ID"),
		Name:     os.Getenv("SERVICE_NAME"),
		Port:     port,
		GRPCPort: grpcPort,
		Tags:     []string{"v1"},
	}
}
