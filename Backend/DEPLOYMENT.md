# Deployment Guide

## 🐳 Docker Deployment

### Production Docker Compose

Create a `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: ground_booking
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - ground_booking_network
    restart: always

  auth-service:
    build:
      context: .
      dockerfile: auth-service/Dockerfile
    environment:
      PORT: 8081
      DB_HOST: postgres
      DB_PORT: 5432
      DB_USER: ${DB_USER}
      DB_PASSWORD: ${DB_PASSWORD}
      DB_NAME: ground_booking
      JWT_SECRET: ${JWT_SECRET}
      JWT_EXPIRATION: 24
      ENVIRONMENT: production
    depends_on:
      - postgres
    networks:
      - ground_booking_network
    restart: always

  facility-service:
    build:
      context: .
      dockerfile: facility-service/Dockerfile
    environment:
      PORT: 8082
      DB_HOST: postgres
      DB_PORT: 5432
      DB_USER: ${DB_USER}
      DB_PASSWORD: ${DB_PASSWORD}
      DB_NAME: ground_booking
      JWT_SECRET: ${JWT_SECRET}
      ENVIRONMENT: production
    depends_on:
      - postgres
    networks:
      - ground_booking_network
    restart: always

  booking-service:
    build:
      context: .
      dockerfile: booking-service/Dockerfile
    environment:
      PORT: 8083
      DB_HOST: postgres
      DB_PORT: 5432
      DB_USER: ${DB_USER}
      DB_PASSWORD: ${DB_PASSWORD}
      DB_NAME: ground_booking
      JWT_SECRET: ${JWT_SECRET}
      ENVIRONMENT: production
      AUTH_SERVICE_URL: http://auth-service:8081/api/v1
      FACILITY_SERVICE_URL: http://facility-service:8082/api/v1
    depends_on:
      - postgres
      - auth-service
      - facility-service
    networks:
      - ground_booking_network
    restart: always

  api-gateway:
    build:
      context: .
      dockerfile: api-gateway/Dockerfile
    environment:
      PORT: 8080
      AUTH_SERVICE_URL: http://auth-service:8081
      FACILITY_SERVICE_URL: http://facility-service:8082
      BOOKING_SERVICE_URL: http://booking-service:8083
    ports:
      - "80:8080"
    depends_on:
      - auth-service
      - facility-service
      - booking-service
    networks:
      - ground_booking_network
    restart: always

  nginx:
    image: nginx:alpine
    ports:
      - "443:443"
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
    depends_on:
      - api-gateway
    networks:
      - ground_booking_network
    restart: always

volumes:
  postgres_data:

networks:
  ground_booking_network:
    driver: bridge
```

### Deploy with Docker

```bash
# Create .env file with production values
cat > .env << EOF
DB_USER=production_user
DB_PASSWORD=your_secure_password_here
JWT_SECRET=your_very_secure_random_secret_key_here
EOF

# Deploy
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Scale services
docker-compose -f docker-compose.prod.yml up -d --scale booking-service=3
```

## ☸️ Kubernetes Deployment

### Prerequisites
- Kubernetes cluster (EKS, GKE, AKS, or local)
- kubectl configured
- Docker images pushed to registry

### 1. Create Namespace

```yaml
# namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: ground-booking
```

### 2. Create Secrets

```bash
kubectl create secret generic ground-booking-secrets \
  --from-literal=db-user=postgres \
  --from-literal=db-password=your-password \
  --from-literal=jwt-secret=your-jwt-secret \
  -n ground-booking
```

### 3. PostgreSQL Deployment

```yaml
# postgres-deployment.yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: postgres-pvc
  namespace: ground-booking
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 10Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: postgres
  namespace: ground-booking
spec:
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
      - name: postgres
        image: postgres:15-alpine
        env:
        - name: POSTGRES_USER
          valueFrom:
            secretKeyRef:
              name: ground-booking-secrets
              key: db-user
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: ground-booking-secrets
              key: db-password
        - name: POSTGRES_DB
          value: ground_booking
        ports:
        - containerPort: 5432
        volumeMounts:
        - name: postgres-storage
          mountPath: /var/lib/postgresql/data
      volumes:
      - name: postgres-storage
        persistentVolumeClaim:
          claimName: postgres-pvc
---
apiVersion: v1
kind: Service
metadata:
  name: postgres
  namespace: ground-booking
spec:
  selector:
    app: postgres
  ports:
  - port: 5432
    targetPort: 5432
```

### 4. Auth Service Deployment

```yaml
# auth-service-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-service
  namespace: ground-booking
spec:
  replicas: 2
  selector:
    matchLabels:
      app: auth-service
  template:
    metadata:
      labels:
        app: auth-service
    spec:
      containers:
      - name: auth-service
        image: your-registry/auth-service:latest
        env:
        - name: PORT
          value: "8081"
        - name: DB_HOST
          value: postgres
        - name: DB_PORT
          value: "5432"
        - name: DB_USER
          valueFrom:
            secretKeyRef:
              name: ground-booking-secrets
              key: db-user
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: ground-booking-secrets
              key: db-password
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: ground-booking-secrets
              key: jwt-secret
        - name: ENVIRONMENT
          value: production
        ports:
        - containerPort: 8081
---
apiVersion: v1
kind: Service
metadata:
  name: auth-service
  namespace: ground-booking
spec:
  selector:
    app: auth-service
  ports:
  - port: 8081
    targetPort: 8081
```

### 5. Ingress Configuration

```yaml
# ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: ground-booking-ingress
  namespace: ground-booking
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  ingressClassName: nginx
  tls:
  - hosts:
    - api.yourdomain.com
    secretName: ground-booking-tls
  rules:
  - host: api.yourdomain.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: api-gateway
            port:
              number: 8080
```

### Deploy to Kubernetes

```bash
# Apply configurations
kubectl apply -f namespace.yaml
kubectl apply -f postgres-deployment.yaml
kubectl apply -f auth-service-deployment.yaml
kubectl apply -f facility-service-deployment.yaml
kubectl apply -f booking-service-deployment.yaml
kubectl apply -f api-gateway-deployment.yaml
kubectl apply -f ingress.yaml

# Check status
kubectl get pods -n ground-booking
kubectl get services -n ground-booking

# View logs
kubectl logs -f deployment/auth-service -n ground-booking
```

## 🌐 Cloud Providers

### AWS ECS/Fargate

1. Push images to ECR
2. Create ECS task definitions
3. Set up Application Load Balancer
4. Configure RDS PostgreSQL

### Google Cloud Run

```bash
# Build and push
gcloud builds submit --tag gcr.io/PROJECT-ID/auth-service auth-service/

# Deploy
gcloud run deploy auth-service \
  --image gcr.io/PROJECT-ID/auth-service \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

### Azure Container Instances

```bash
# Create resource group
az group create --name ground-booking --location eastus

# Deploy container
az container create \
  --resource-group ground-booking \
  --name auth-service \
  --image your-registry/auth-service:latest \
  --ports 8081 \
  --environment-variables \
    PORT=8081 \
    DB_HOST=your-db-host \
    JWT_SECRET=your-secret
```

## 🔒 Security Checklist

- [ ] Change default JWT secret
- [ ] Use strong database passwords
- [ ] Enable HTTPS/TLS
- [ ] Set up firewall rules
- [ ] Enable rate limiting
- [ ] Configure CORS properly
- [ ] Use secrets management (Vault, AWS Secrets Manager)
- [ ] Enable database encryption
- [ ] Set up monitoring and alerts
- [ ] Regular security updates
- [ ] Backup strategy

## 📊 Monitoring

### Health Checks

Each service exposes a `/health` endpoint:

```bash
curl http://localhost:8080/health
curl http://localhost:8081/health
curl http://localhost:8082/health
curl http://localhost:8083/health
```

### Prometheus Metrics (Optional)

Add prometheus middleware to collect metrics.

### Logging

Use centralized logging:
- ELK Stack (Elasticsearch, Logstash, Kibana)
- Datadog
- CloudWatch (AWS)
- Stackdriver (GCP)

## 🔄 CI/CD Pipeline

### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Build Docker images
        run: |
          docker build -t auth-service:${{ github.sha }} -f auth-service/Dockerfile .
          docker build -t facility-service:${{ github.sha }} -f facility-service/Dockerfile .
          docker build -t booking-service:${{ github.sha }} -f booking-service/Dockerfile .
          docker build -t api-gateway:${{ github.sha }} -f api-gateway/Dockerfile .
      
      - name: Push to Registry
        run: |
          echo ${{ secrets.DOCKER_PASSWORD }} | docker login -u ${{ secrets.DOCKER_USERNAME }} --password-stdin
          docker push auth-service:${{ github.sha }}
          # ... push other services
      
      - name: Deploy to Kubernetes
        run: |
          kubectl set image deployment/auth-service auth-service=auth-service:${{ github.sha }}
```

## 🎯 Performance Tuning

1. **Database Connection Pooling**: Configure GORM connection pool
2. **Caching**: Add Redis for session/data caching
3. **Load Balancing**: Use NGINX or cloud load balancers
4. **Horizontal Scaling**: Scale service replicas based on load
5. **CDN**: Use CDN for static assets

## 📝 Backup & Recovery

### Database Backup

```bash
# Automated backup script
docker exec postgres pg_dump -U postgres ground_booking > backup_$(date +%Y%m%d).sql

# Restore
docker exec -i postgres psql -U postgres ground_booking < backup_20240101.sql
```

### Kubernetes Backup

Use tools like Velero for cluster backups.
