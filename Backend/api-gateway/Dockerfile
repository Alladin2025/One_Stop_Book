# API Gateway Dockerfile
FROM golang:1.23-alpine AS builder

WORKDIR /build

# Copy proto and shared modules
COPY proto/ ./proto/
COPY shared/ ./shared/

# Copy api-gateway
COPY api-gateway/ ./api-gateway/

WORKDIR /build/api-gateway

# Download dependencies
RUN go mod tidy

# Build the application
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o main .

# Final stage
FROM alpine:latest

RUN apk --no-cache add ca-certificates && \
    apk upgrade --no-cache busybox

WORKDIR /root/

COPY --from=builder /build/api-gateway/main .

EXPOSE 8080

CMD ["./main"]
