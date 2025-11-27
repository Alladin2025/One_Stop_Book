# Snyk Security Testing Guide - One Stop Book

## 📋 Overview

Snyk is a developer security platform that helps find and fix security vulnerabilities in your code, dependencies, containers, and infrastructure as code. This guide covers Snyk integration for the One Stop Book application.

---

## 🎯 What Snyk Tests

### 1. **Open Source Dependencies (SCA - Software Composition Analysis)**
   - Scans `package.json`, `go.mod`, `requirements.txt`
   - Identifies vulnerable dependencies
   - Provides fix recommendations

### 2. **Code Security (SAST - Static Application Security Testing)**
   - Scans your source code for security vulnerabilities
   - Detects SQL injection, XSS, authentication issues
   - Language-specific security patterns

### 3. **Container Security**
   - Scans Docker images for vulnerabilities
   - Base image recommendations
   - Dockerfile best practices

### 4. **Infrastructure as Code (IaC)**
   - Scans `docker-compose.yml`, Kubernetes files
   - Configuration security issues
   - Compliance violations

---

## 🚀 Quick Start

### Prerequisites
- ✅ Snyk CLI installed (`npm install -g snyk`)
- ✅ Snyk account authenticated (`snyk auth`)
- ✅ Project access rights

### Basic Commands

```powershell
# Test current directory for vulnerabilities
snyk test

# Test and monitor project (sends results to Snyk dashboard)
snyk monitor

# Test specific package manager
snyk test --file=package.json

# Test Docker image
snyk container test <image-name>

# Test Infrastructure as Code
snyk iac test
```

---

## 📦 Testing by Component

### 1. Frontend Testing (React/Node.js)

#### Test Dependencies
```powershell
cd Frontend
snyk test --all-projects
```

#### Generate Report
```powershell
snyk test --json > snyk-frontend-report.json
snyk test --json | snyk-to-html -o snyk-frontend-report.html
```

#### Fix Vulnerabilities
```powershell
# Interactive fix wizard
snyk wizard

# Automatic fixes
snyk fix
```

#### Monitor Frontend
```powershell
snyk monitor --project-name="One-Stop-Book-Frontend"
```

---

### 2. Backend Testing (Go Microservices)

#### Test All Go Modules
```powershell
cd Backend

# Test Auth Service
cd auth-service
snyk test --file=go.mod

# Test Booking Service
cd ../booking-service
snyk test --file=go.mod

# Test Facility Service
cd ../facility-service
snyk test --file=go.mod

# Test API Gateway
cd ../api-gateway
snyk test --file=go.mod
```

#### Test All Backend Services at Once
```powershell
cd Backend
snyk test --all-projects --detection-depth=4
```

#### Monitor Backend Services
```powershell
cd Backend/auth-service
snyk monitor --project-name="Auth-Service"

cd ../booking-service
snyk monitor --project-name="Booking-Service"

cd ../facility-service
snyk monitor --project-name="Facility-Service"

cd ../api-gateway
snyk monitor --project-name="API-Gateway"
```

---

### 3. Container Testing (Docker Images)

#### Build and Test Images
```powershell
cd Backend.

# Test Auth Service Image
docker build -t auth-service:test ./auth-service
snyk container test auth-service:test --file=auth-service/Dockerfile

# Test Booking Service Image
docker build -t booking-service:test ./booking-service
snyk container test booking-service:test --file=booking-service/Dockerfile

# Test Facility Service Image
docker build -t facility-service:test ./facility-service
snyk container test facility-service:test --file=facility-service/Dockerfile

# Test API Gateway Image
docker build -t api-gateway:test ./api-gateway
snyk container test api-gateway:test --file=api-gateway/Dockerfile
```

#### Monitor Container Images
```powershell
snyk container monitor auth-service:test --file=auth-service/Dockerfile
snyk container monitor booking-service:test --file=booking-service/Dockerfile
snyk container monitor facility-service:test --file=facility-service/Dockerfile
snyk container monitor api-gateway:test --file=api-gateway/Dockerfile
```

---

### 4. Infrastructure as Code Testing

#### Test Docker Compose
```powershell
cd Backend
snyk iac test docker-compose.yml
```

#### Generate IaC Report
```powershell
snyk iac test docker-compose.yml --json > snyk-iac-report.json
snyk iac test docker-compose.yml --sarif > snyk-iac-report.sarif
```

---

## 🔧 Integration with CI/CD

### GitHub Actions Workflow

Create `.github/workflows/snyk-security.yml`:

```yaml
name: Snyk Security Scan

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]
  schedule:
    # Run daily at 2 AM
    - cron: '0 2 * * *'

jobs:
  snyk-frontend:
    name: Snyk Frontend Scan
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: |
          cd Frontend
          npm ci
      
      - name: Run Snyk to check for vulnerabilities
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          command: test
          args: --severity-threshold=high --file=Frontend/package.json
      
      - name: Monitor Frontend on Snyk
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          command: monitor
          args: --project-name=One-Stop-Book-Frontend

  snyk-backend:
    name: Snyk Backend Scan
    runs-on: ubuntu-latest
    strategy:
      matrix:
        service: [auth-service, booking-service, facility-service, api-gateway]
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Go
        uses: actions/setup-go@v4
        with:
          go-version: '1.21'
      
      - name: Run Snyk to check for vulnerabilities
        uses: snyk/actions/golang@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          command: test
          args: --severity-threshold=high --file=Backend/${{ matrix.service }}/go.mod
      
      - name: Monitor Backend Service on Snyk
        uses: snyk/actions/golang@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          command: monitor
          args: --project-name=${{ matrix.service }}

  snyk-container:
    name: Snyk Container Scan
    runs-on: ubuntu-latest
    strategy:
      matrix:
        service: [auth-service, booking-service, facility-service, api-gateway]
    steps:
      - uses: actions/checkout@v3
      
      - name: Build Docker image
        run: |
          cd Backend/${{ matrix.service }}
          docker build -t ${{ matrix.service }}:${{ github.sha }} .
      
      - name: Run Snyk to check Docker image
        uses: snyk/actions/docker@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          image: ${{ matrix.service }}:${{ github.sha }}
          args: --file=Backend/${{ matrix.service }}/Dockerfile

  snyk-iac:
    name: Snyk IaC Scan
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Run Snyk IaC test
        uses: snyk/actions/iac@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          file: Backend/docker-compose.yml
```

---

## 📊 Snyk Reports and Dashboards

### Generate HTML Reports

Install `snyk-to-html`:
```powershell
npm install -g snyk-to-html
```

Generate reports:
```powershell
# Frontend Report
cd Frontend
snyk test --json | snyk-to-html -o snyk-frontend-report.html

# Backend Reports
cd Backend/auth-service
snyk test --json | snyk-to-html -o snyk-auth-report.html

cd ../booking-service
snyk test --json | snyk-to-html -o snyk-booking-report.html

cd ../facility-service
snyk test --json | snyk-to-html -o snyk-facility-report.html
```

### Access Snyk Dashboard
1. Visit https://app.snyk.io/
2. View all monitored projects
3. Check vulnerability trends
4. Review fix recommendations
5. Set up alerts and notifications

---

## 🛡️ Vulnerability Severity Levels

### Snyk Severity Ratings:
- **Critical**: Immediate action required - exploitable vulnerabilities
- **High**: Should be fixed soon - significant security risk
- **Medium**: Should be addressed - moderate risk
- **Low**: Nice to fix - minor risk

### Recommended Actions:
```powershell
# Fail build on critical vulnerabilities only
snyk test --severity-threshold=critical

# Fail build on high and above
snyk test --severity-threshold=high

# Report all vulnerabilities but don't fail
snyk test || true
```

---

## 🔄 Continuous Monitoring

### Set Up Project Monitoring
```powershell
# Monitor all projects
cd Frontend
snyk monitor

cd ../Backend/auth-service
snyk monitor

cd ../booking-service
snyk monitor

cd ../facility-service
snyk monitor

cd ../api-gateway
snyk monitor
```

### Email Alerts
1. Go to https://app.snyk.io/manage/notifications
2. Enable email alerts for:
   - New vulnerabilities discovered
   - Weekly summary reports
   - Critical severity issues

### Slack Integration
1. Go to https://app.snyk.io/manage/integrations
2. Connect Slack workspace
3. Configure notification channels

---

## 🐛 Common Vulnerabilities and Fixes

### 1. Dependency Vulnerabilities

**Problem**: Outdated npm packages
```bash
Found 5 vulnerabilities in package.json
```

**Solution**:
```powershell
# Auto-fix with Snyk
snyk fix

# Manual update
npm update
npm audit fix
```

### 2. Go Module Vulnerabilities

**Problem**: Vulnerable Go packages
```bash
✗ High severity vulnerability found in golang.org/x/crypto
```

**Solution**:
```powershell
# Update Go dependencies
go get -u golang.org/x/crypto@latest
go mod tidy

# Verify fix
snyk test
```

### 3. Container Base Image Issues

**Problem**: Vulnerable base image
```bash
Base image: postgres:15 contains 42 vulnerabilities
```

**Solution**:
```dockerfile
# Use specific version with fewer vulnerabilities
FROM postgres:15.5-alpine

# Or use Snyk recommended base image
FROM postgres:15.5-bookworm-slim
```

### 4. Docker Compose Security Issues

**Problem**: Exposed ports, weak passwords
```bash
✗ Port 5432 is exposed to public internet
✗ Default credentials detected
```

**Solution**:
```yaml
# Don't expose unnecessary ports
services:
  postgres:
    ports:
      - "127.0.0.1:5433:5432"  # Bind to localhost only
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD}  # Use environment variable
```

---

## 📋 Snyk Testing Checklist

### Initial Setup
- [ ] Install Snyk CLI
- [ ] Authenticate with Snyk account
- [ ] Connect GitHub repository
- [ ] Set up Snyk organization

### Frontend Testing
- [ ] Test Frontend dependencies (`snyk test`)
- [ ] Monitor Frontend project (`snyk monitor`)
- [ ] Generate HTML report
- [ ] Fix critical vulnerabilities

### Backend Testing
- [ ] Test Auth Service Go modules
- [ ] Test Booking Service Go modules
- [ ] Test Facility Service Go modules
- [ ] Test API Gateway Go modules
- [ ] Monitor all backend services

### Container Testing
- [ ] Build Docker images
- [ ] Test Auth Service container
- [ ] Test Booking Service container
- [ ] Test Facility Service container
- [ ] Test API Gateway container
- [ ] Review base image recommendations

### Infrastructure Testing
- [ ] Test docker-compose.yml
- [ ] Fix IaC security issues
- [ ] Review port exposures
- [ ] Check credential management

### CI/CD Integration
- [ ] Add Snyk to GitHub Actions
- [ ] Set SNYK_TOKEN secret
- [ ] Configure severity thresholds
- [ ] Test workflow execution

---

## 🎯 Testing Workflow

### Development Phase
```powershell
# 1. Test before commit
cd Frontend
snyk test

cd ../Backend/auth-service
snyk test

# 2. Fix issues
snyk fix

# 3. Commit changes
git add .
git commit -m "fix: security vulnerabilities"

# 4. CI/CD will run Snyk again
```

### Weekly Maintenance
```powershell
# Monday: Check Snyk dashboard
# Review new vulnerabilities
# Prioritize fixes

# Wednesday: Update dependencies
cd Frontend
npm update
snyk test

cd Backend
# Update Go modules
go get -u ./...
go mod tidy

# Friday: Generate reports
snyk test --json | snyk-to-html -o weekly-report.html
```

---

## 📈 Success Metrics

### Target Goals:
- **Zero Critical Vulnerabilities**: Always
- **High Severity**: Fix within 1 week
- **Medium Severity**: Fix within 1 month
- **Low Severity**: Address quarterly

### Monitoring:
- Track vulnerability trends monthly
- Measure fix response time
- Monitor dependency update frequency
- Review security policy compliance

---

## 🔧 Advanced Configuration

### .snyk Policy File

Create `.snyk` in project root:
```yaml
# Snyk (https://snyk.io) policy file

version: v1.25.0

# Ignore specific vulnerabilities (use sparingly)
ignore:
  'SNYK-JS-AXIOS-1234567':
    - '*':
        reason: 'Not exploitable in our use case'
        expires: '2025-12-31T00:00:00.000Z'

# Patch rules
patch:
  'SNYK-JS-LODASH-7654321':
    - lodash:
        patched: '2025-01-15T00:00:00.000Z'

# Fail conditions
failThreshold: high

# Exclude directories
exclude:
  - node_modules/
  - coverage/
  - dist/
  - build/
```

### Custom Severity Thresholds

```powershell
# Fail on critical only (CI/CD)
snyk test --severity-threshold=critical

# Report all, fail on high+ (local dev)
snyk test --severity-threshold=high

# Custom JSON output with filters
snyk test --json | jq '.vulnerabilities[] | select(.severity=="high" or .severity=="critical")'
```

---

## 🆘 Troubleshooting

### Issue: Snyk CLI not found
```powershell
# Solution: Reinstall globally
npm install -g snyk
```

### Issue: Authentication failed
```powershell
# Solution: Re-authenticate
snyk auth
```

### Issue: Too many vulnerabilities
```powershell
# Solution: Start with critical, work down
snyk test --severity-threshold=critical
snyk fix
```

### Issue: Go module scan fails
```powershell
# Solution: Ensure go.mod is up to date
go mod tidy
snyk test --file=go.mod
```

### Issue: False positives
```powershell
# Solution: Add to .snyk policy file
# Review carefully - ensure it's truly not exploitable
```

---

## 📚 Resources

### Documentation
- Official Docs: https://docs.snyk.io/
- CLI Reference: https://docs.snyk.io/snyk-cli
- GitHub Actions: https://github.com/snyk/actions

### Learning
- Snyk Learn: https://learn.snyk.io/
- Security Best Practices: https://snyk.io/learn/
- Vulnerability Database: https://security.snyk.io/

### Support
- Community Forum: https://community.snyk.io/
- Support Portal: https://support.snyk.io/
- Status Page: https://status.snyk.io/

---

## ✅ Quick Commands Reference

```powershell
# Basic Testing
snyk test                          # Test current project
snyk test --all-projects          # Test all projects
snyk monitor                      # Monitor on Snyk dashboard

# Specific Tests
snyk test --file=package.json     # Test Node.js
snyk test --file=go.mod           # Test Go
snyk container test <image>       # Test Docker
snyk iac test                     # Test IaC

# Fixes
snyk fix                          # Auto-fix vulnerabilities
snyk wizard                       # Interactive fix wizard

# Reports
snyk test --json                  # JSON output
snyk test --sarif                 # SARIF output
snyk test --json | snyk-to-html   # HTML report

# Configuration
snyk auth                         # Authenticate
snyk config set api=<token>       # Set API token
snyk ignore --id=<vuln-id>       # Ignore vulnerability

# Advanced
snyk test --severity-threshold=high
snyk test --dev                   # Include dev dependencies
snyk test --all-projects --detection-depth=4
```

---

## 🎓 Conclusion

Snyk provides comprehensive security testing for:
1. ✅ **Dependencies**: npm packages and Go modules
2. ✅ **Code**: Static analysis for security issues
3. ✅ **Containers**: Docker image vulnerabilities
4. ✅ **Infrastructure**: Configuration security

**Next Steps**:
1. Run initial scans on all components
2. Fix critical and high vulnerabilities
3. Set up CI/CD integration
4. Enable continuous monitoring
5. Establish weekly review process

**Estimated Setup Time**: 2-4 hours
**Ongoing Effort**: 1-2 hours per week

---

**For Questions**: Contact DevSecOps team or refer to https://docs.snyk.io/
