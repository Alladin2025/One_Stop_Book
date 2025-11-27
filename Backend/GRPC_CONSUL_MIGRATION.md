# gRPC and Consul Migration Guide

## Overview
This guide documents the migration of the Ground Booking System from REST-based HTTP communication to gRPC with Consul service discovery.

## Architecture Changes

### Before
- **Communication**: REST/HTTP with JSON
- **Service Discovery**: Hardcoded environment variables
- **API Gateway**: HTTP reverse proxy

### After
- **Communication**: gRPC with Protocol Buffers (internal), REST for frontend
- **Service Discovery**: Consul with dynamic service registration
- **API Gateway**: REST to gRPC translator with Consul discovery

## Components Added

### 1. Protocol Buffer Definitions
Located in `Backend/proto/`:
- `auth.proto` - Authentication and user management
- `facility.proto` - Facility and maintenance operations
- `booking.proto` - Booking operations

### 2. Consul Service Registry
- **Container**: `consul` running on port 8500
- **UI**: http://localhost:8500/ui
- **Features**:
  - Service registration/deregistration
  - Health checking (REST + gRPC)
  - Dynamic service discovery

### 3. gRPC Servers
Each microservice now runs:
- **REST API**: Original port (8081, 8082, 8083)
- **gRPC Server**: New port (9081, 9082, 9083)

### 4. Shared Consul Package
`Backend/shared/consul/registry.go` provides:
- Service registration
- Service discovery
- Health check management

## Setup Instructions

### Prerequisites
1. Install Protocol Buffer compiler:
   ```powershell
   # Windows (using Chocolatey)
   choco install protoc
   
   # Or download from https://github.com/protocolbuffers/protobuf/releases
   ```

2. Install Go plugins:
   ```powershell
   go install google.golang.org/protobuf/cmd/protoc-gen-go@latest
   go install google.golang.org/grpc/cmd/protoc-gen-go-grpc@latest
   ```

### Step 1: Generate Protocol Buffer Code
```powershell
cd Backend
.\generate-proto.ps1
```

This generates `_grpc.pb.go` and `.pb.go` files for each proto definition.

### Step 2: Update Dependencies
```powershell
# Update each service
cd auth-service
go mod tidy

cd ../facility-service
go mod tidy

cd ../booking-service
go mod tidy

cd ../api-gateway
go mod tidy

cd ../shared
go mod tidy
```

### Step 3: Start Services with Docker Compose
```powershell
cd Backend
docker-compose up --build
```

Services will start in this order:
1. Consul (service discovery)
2. PostgreSQL (database)
3. Auth Service (REST: 8081, gRPC: 9081)
4. Facility Service (REST: 8082, gRPC: 9082)
5. Booking Service (REST: 8083, gRPC: 9083)
6. API Gateway (REST: 8000)

### Step 4: Verify Service Registration
Open Consul UI: http://localhost:8500/ui

You should see:
- `auth-service` (REST)
- `auth-service-grpc` (gRPC)
- `facility-service` (REST)
- `facility-service-grpc` (gRPC)
- `booking-service` (REST)
- `booking-service-grpc` (gRPC)

All services should show "passing" health checks.

## Service Communication Patterns

### Frontend → API Gateway (REST)
```
Frontend (React) 
  ↓ HTTP/JSON
API Gateway :8000
```

### API Gateway → Services (gRPC)
```
API Gateway
  ↓ gRPC (via Consul discovery)
Auth/Facility/Booking Services
```

### Service → Service (gRPC)
```
Booking Service
  ↓ gRPC (via Consul discovery)
Auth Service (get user info)
Facility Service (get facility info)
```

## Environment Variables

### Common Variables
```env
# Consul Configuration
CONSUL_HOST=consul
CONSUL_PORT=8500

# Service Registration
SERVICE_NAME=auth-service
SERVICE_ID=auth-service-1
PORT=8081
GRPC_PORT=9081
```

### Service-Specific
Each service has:
- `PORT`: REST API port
- `GRPC_PORT`: gRPC server port
- `SERVICE_NAME`: Unique service identifier
- `SERVICE_ID`: Unique instance identifier

## API Compatibility

### Frontend Compatibility
✅ **No changes required** - Frontend continues to use REST API

The API Gateway translates:
```
REST Request → gRPC Call → gRPC Response → REST Response
```

### Backward Compatibility
Both REST and gRPC are available:
- **REST**: For frontend and external clients
- **gRPC**: For internal service-to-service communication

## Benefits

### Performance
- **Faster**: Binary protocol vs JSON parsing
- **Efficient**: HTTP/2 multiplexing
- **Typed**: Compile-time type checking

### Reliability
- **Auto-discovery**: Services find each other via Consul
- **Health checks**: Automatic failover to healthy instances
- **Graceful shutdown**: Proper deregistration on stop

### Scalability
- **Horizontal scaling**: Easy to add more service instances
- **Load balancing**: Built-in with Consul
- **Service mesh**: Foundation for Istio/Linkerd

## Monitoring

### Consul UI
- **URL**: http://localhost:8500/ui
- **View**: Service health, instances, configurations

### Health Checks
All services provide:
- **REST**: `GET /health` endpoint
- **gRPC**: Health check service (standard)

### Logs
```powershell
# View all logs
docker-compose logs -f

# View specific service
docker-compose logs -f auth-service
docker-compose logs -f consul
```

## Troubleshooting

### Services not registering with Consul
1. Check Consul is running: `docker ps | grep consul`
2. Check environment variables are set
3. View service logs: `docker-compose logs <service-name>`

### gRPC connection errors
1. Verify gRPC ports are exposed in docker-compose.yml
2. Check firewall rules
3. Ensure proto files were generated correctly

### Service discovery failing
1. Check Consul health: http://localhost:8500/ui
2. Verify service names match in registration and discovery
3. Check network connectivity between containers

## Development Workflow

### Adding a New gRPC Endpoint
1. Update `.proto` file with new RPC method
2. Run `generate-proto.ps1`
3. Implement method in gRPC server
4. Update API Gateway to call new method
5. Test with gRPC client

### Adding a New Service
1. Create proto definition
2. Generate gRPC code
3. Implement gRPC server
4. Add to docker-compose.yml with Consul config
5. Register with Consul in main.go
6. Update API Gateway routing

## Migration Checklist

- [x] Protocol Buffer definitions created
- [x] Consul container added to docker-compose
- [x] gRPC dependencies added to all services
- [x] gRPC servers implemented
- [x] Consul registration utility created
- [ ] Auth service updated to use Consul
- [ ] Facility service updated to use Consul  
- [ ] Booking service updated to use Consul
- [ ] API Gateway updated to use gRPC clients
- [ ] Service-to-service calls updated to gRPC
- [ ] Integration testing completed
- [ ] Documentation updated

## Next Steps

1. **Complete Service Updates**: Update facility-service and booking-service main.go files
2. **Update API Gateway**: Replace HTTP proxy with gRPC clients
3. **Update Inter-service Communication**: Replace HTTP calls with gRPC in booking-service
4. **Testing**: Comprehensive testing of all endpoints
5. **Performance Benchmarking**: Compare REST vs gRPC performance
6. **Production Deployment**: Update deployment scripts and configs

## Resources

- [gRPC Documentation](https://grpc.io/docs/)
- [Protocol Buffers](https://developers.google.com/protocol-buffers)
- [Consul Documentation](https://www.consul.io/docs)
- [gRPC-Go Tutorial](https://grpc.io/docs/languages/go/quickstart/)
