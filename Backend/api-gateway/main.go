package main

import (
	"fmt"
	"log"
	"net/http"
	"net/http/httputil"
	"net/url"
	"os"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	consulapi "github.com/hashicorp/consul/api"
)

// ServiceRegistry manages service discovery via Consul
type ServiceRegistry struct {
	consulClient *consulapi.Client
	cache        map[string]*ServiceCache
	cacheMutex   sync.RWMutex
	cacheTTL     time.Duration
}

// ServiceCache stores cached service information
type ServiceCache struct {
	URL       string
	ExpiresAt time.Time
}

// NewServiceRegistry creates a new service registry with Consul client
func NewServiceRegistry() (*ServiceRegistry, error) {
	consulHost := getEnv("CONSUL_HOST", "localhost")
	consulPort := getEnv("CONSUL_PORT", "8500")

	config := consulapi.DefaultConfig()
	config.Address = fmt.Sprintf("%s:%s", consulHost, consulPort)

	client, err := consulapi.NewClient(config)
	if err != nil {
		return nil, fmt.Errorf("failed to create consul client: %w", err)
	}

	// Test connection
	_, err = client.Agent().Self()
	if err != nil {
		log.Printf("Warning: Unable to connect to Consul at %s: %v", config.Address, err)
		log.Printf("Falling back to environment variable configuration")
		return &ServiceRegistry{
			consulClient: nil,
			cache:        make(map[string]*ServiceCache),
			cacheTTL:     30 * time.Second,
		}, nil
	}

	log.Printf("Successfully connected to Consul at %s", config.Address)
	return &ServiceRegistry{
		consulClient: client,
		cache:        make(map[string]*ServiceCache),
		cacheTTL:     30 * time.Second,
	}, nil
}

// DiscoverService finds a healthy service instance from Consul
func (sr *ServiceRegistry) DiscoverService(serviceName string) (string, error) {
	// Check if Consul is available
	if sr.consulClient == nil {
		return sr.fallbackToEnv(serviceName)
	}

	// Check cache first
	sr.cacheMutex.RLock()
	if cached, exists := sr.cache[serviceName]; exists && time.Now().Before(cached.ExpiresAt) {
		sr.cacheMutex.RUnlock()
		log.Printf("Using cached address for %s: %s", serviceName, cached.URL)
		return cached.URL, nil
	}
	sr.cacheMutex.RUnlock()

	// Query Consul for healthy service instances
	services, _, err := sr.consulClient.Health().Service(serviceName, "", true, nil)
	if err != nil {
		log.Printf("Error discovering service %s from Consul: %v", serviceName, err)
		return sr.fallbackToEnv(serviceName)
	}

	if len(services) == 0 {
		log.Printf("No healthy instances found for service: %s", serviceName)
		return sr.fallbackToEnv(serviceName)
	}

	// Use first healthy instance
	service := services[0]
	serviceURL := fmt.Sprintf("http://%s:%d", service.Service.Address, service.Service.Port)

	// Cache the result
	sr.cacheMutex.Lock()
	sr.cache[serviceName] = &ServiceCache{
		URL:       serviceURL,
		ExpiresAt: time.Now().Add(sr.cacheTTL),
	}
	sr.cacheMutex.Unlock()

	log.Printf("Discovered %s at %s", serviceName, serviceURL)
	return serviceURL, nil
}

// fallbackToEnv returns service URL from environment variables
func (sr *ServiceRegistry) fallbackToEnv(serviceName string) (string, error) {
	var envKey, defaultURL string

	switch serviceName {
	case "auth-service":
		envKey = "AUTH_SERVICE_URL"
		defaultURL = "http://localhost:8081"
	case "facility-service":
		envKey = "FACILITY_SERVICE_URL"
		defaultURL = "http://localhost:8082"
	case "booking-service":
		envKey = "BOOKING_SERVICE_URL"
		defaultURL = "http://localhost:8083"
	default:
		return "", fmt.Errorf("unknown service: %s", serviceName)
	}

	url := getEnv(envKey, defaultURL)
	log.Printf("Using fallback URL for %s: %s", serviceName, url)
	return url, nil
}

// InvalidateCache clears cached service addresses
func (sr *ServiceRegistry) InvalidateCache(serviceName string) {
	sr.cacheMutex.Lock()
	defer sr.cacheMutex.Unlock()
	delete(sr.cache, serviceName)
	log.Printf("Invalidated cache for %s", serviceName)
}

func getEnv(key, defaultValue string) string {
	value := os.Getenv(key)
	if value == "" {
		return defaultValue
	}
	return value
}

// createDynamicProxy creates a proxy that discovers service on each request
func createDynamicProxy(registry *ServiceRegistry, serviceName string) gin.HandlerFunc {
	return func(c *gin.Context) {
		// Discover service URL from Consul
		targetURL, err := registry.DiscoverService(serviceName)
		if err != nil {
			log.Printf("Failed to discover service %s: %v", serviceName, err)
			c.JSON(http.StatusServiceUnavailable, gin.H{
				"success": false,
				"error":   fmt.Sprintf("Service %s is currently unavailable", serviceName),
			})
			return
		}

		// Parse target URL
		target, err := url.Parse(targetURL)
		if err != nil {
			log.Printf("Failed to parse target URL %s: %v", targetURL, err)
			c.JSON(http.StatusInternalServerError, gin.H{
				"success": false,
				"error":   "Internal server error",
			})
			return
		}

		// Create and execute proxy
		proxy := httputil.NewSingleHostReverseProxy(target)

		// Add error handler
		proxy.ErrorHandler = func(w http.ResponseWriter, r *http.Request, err error) {
			log.Printf("Proxy error for %s: %v", serviceName, err)
			// Invalidate cache on error
			registry.InvalidateCache(serviceName)
			w.WriteHeader(http.StatusBadGateway)
			w.Write([]byte(`{"success": false, "error": "Service temporarily unavailable"}`))
		}

		proxy.ServeHTTP(c.Writer, c.Request)
	}
}

func corsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "*")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "*")
		c.Writer.Header().Set("Access-Control-Expose-Headers", "*")
		c.Writer.Header().Set("Access-Control-Max-Age", "3600")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	}
}

func main() {
	// Initialize service registry with Consul
	registry, err := NewServiceRegistry()
	if err != nil {
		log.Fatalf("Failed to initialize service registry: %v", err)
	}

	router := gin.Default()
	// Enable CORS middleware
	router.Use(corsMiddleware())

	// Health check
	router.GET("/health", func(c *gin.Context) {
		consulHealthy := registry.consulClient != nil
		status := "healthy"

		if !consulHealthy {
			status = "degraded - using fallback configuration"
		}

		c.JSON(http.StatusOK, gin.H{
			"status":         status,
			"service":        "api-gateway",
			"consul_enabled": consulHealthy,
		})
	})

	// Consul health endpoint
	router.GET("/health/consul", func(c *gin.Context) {
		if registry.consulClient == nil {
			c.JSON(http.StatusServiceUnavailable, gin.H{
				"consul": "disconnected",
			})
			return
		}

		_, err := registry.consulClient.Agent().Self()
		if err != nil {
			c.JSON(http.StatusServiceUnavailable, gin.H{
				"consul": "unhealthy",
				"error":  err.Error(),
			})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"consul": "healthy",
		})
	})

	// API Gateway routing with dynamic service discovery
	api := router.Group("/api/v1")
	{
		// Auth Service routes
		auth := api.Group("/auth")
		{
			auth.Any("/*path", createDynamicProxy(registry, "auth-service"))
			auth.Any("", createDynamicProxy(registry, "auth-service"))
		}

		// Admin routes (also handled by Auth Service)
		admin := api.Group("/admin")
		{
			admin.Any("/*path", createDynamicProxy(registry, "auth-service"))
			admin.Any("", createDynamicProxy(registry, "auth-service"))
		}

		users := api.Group("/users")
		{
			users.Any("/*path", createDynamicProxy(registry, "auth-service"))
			users.Any("", createDynamicProxy(registry, "auth-service"))
		}

		// Facility Service routes
		facilities := api.Group("/facilities")
		{
			facilities.Any("/*path", createDynamicProxy(registry, "facility-service"))
			facilities.Any("", createDynamicProxy(registry, "facility-service"))
		}

		// Booking Service routes
		bookings := api.Group("/bookings")
		{
			bookings.Any("/*path", createDynamicProxy(registry, "booking-service"))
			bookings.Any("", createDynamicProxy(registry, "booking-service"))
		}
	}

	// Start gateway
	port := getEnv("PORT", "8080")
	log.Printf("API Gateway starting on port %s", port)
	log.Printf("Service discovery mode: %s", func() string {
		if registry.consulClient != nil {
			return "Consul"
		}
		return "Environment Variables (Fallback)"
	}())

	if err := router.Run(":" + port); err != nil {
		log.Fatalf("Failed to start API Gateway: %v", err)
	}
}
