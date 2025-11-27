module api-gateway

go 1.23

replace github.com/ground-booking/proto => ../proto

require (
	github.com/gin-gonic/gin v1.10.0
	github.com/ground-booking/proto v0.0.0
	github.com/hashicorp/consul/api v1.28.2
	google.golang.org/grpc v1.65.0
)
