# Facility Service Dockerfile
FROM golang:1.23-alpine AS builder

WORKDIR /build

# Copy proto and shared modules
COPY proto/ ./proto/
COPY shared/ ./shared/

# Copy facility service
COPY facility-service/ ./facility-service/

WORKDIR /build/facility-service

# Download dependencies
RUN go mod tidy

# Build the application
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o main .

# Final stage
FROM alpine:3.23.3

RUN apk --no-cache add ca-certificates && \
    apk upgrade --no-cache busybox

WORKDIR /root/

COPY --from=builder /build/facility-service/main .

EXPOSE 8082 9082

CMD ["./main"]
