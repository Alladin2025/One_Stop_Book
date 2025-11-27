# Generate Go code from proto files

# Install protoc plugins if not already installed
go install google.golang.org/protobuf/cmd/protoc-gen-go@latest
go install google.golang.org/grpc/cmd/protoc-gen-go-grpc@latest

# Create output directory
New-Item -ItemType Directory -Force -Path "proto\gen"

# Generate Go code for auth service
protoc --go_out=. --go_opt=paths=source_relative `
    --go-grpc_out=. --go-grpc_opt=paths=source_relative `
    proto/auth.proto

# Generate Go code for facility service
protoc --go_out=. --go_opt=paths=source_relative `
    --go-grpc_out=. --go-grpc_opt=paths=source_relative `
    proto/facility.proto

# Generate Go code for booking service
protoc --go_out=. --go_opt=paths=source_relative `
    --go-grpc_out=. --go-grpc_opt=paths=source_relative `
    proto/booking.proto

Write-Host "Proto files generated successfully!" -ForegroundColor Green
