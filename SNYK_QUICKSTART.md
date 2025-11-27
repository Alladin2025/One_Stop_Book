# Snyk Testing - Quick Start Guide

## 🎯 What We're Doing

Snyk is a security testing tool that scans your project for:
- **Vulnerable dependencies** (npm packages, Go modules)
- **Code security issues** (SQL injection, XSS, etc.)
- **Container vulnerabilities** (Docker images)
- **Infrastructure issues** (docker-compose.yml security)

---

## ✅ Setup Complete

1. ✓ Snyk CLI installed globally
2. ✓ Authenticated with Snyk account
3. ✓ Test scripts created
4. ✓ Initial scan completed

---

## 🚀 How to Run Snyk Tests

### Quick Commands

```powershell
# Test everything at once
.\run-snyk-tests.ps1 -Component all

# Test specific components
.\run-snyk-tests.ps1 -Component frontend
.\run-snyk-tests.ps1 -Component backend
.\run-snyk-tests.ps1 -Component containers
.\run-snyk-tests.ps1 -Component iac

# Generate HTML reports
.\run-snyk-tests.ps1 -Component all -GenerateReports

# Monitor on Snyk dashboard
.\run-snyk-tests.ps1 -Component all -Monitor

# Set severity threshold
.\run-snyk-tests.ps1 -SeverityThreshold critical
```

### Manual Testing

```powershell
# Frontend
cd Frontend
snyk test

# Backend services
cd Backend\auth-service
snyk test --file=go.mod

cd ..\booking-service
snyk test --file=go.mod

# Docker containers
cd Backend\auth-service
docker build -t auth-service:test .
snyk container test auth-service:test

# Infrastructure
cd Backend
snyk iac test docker-compose.yml
```

---

## 📊 Current Test Results

### Frontend Scan Results (Just Completed)
- **Dependencies Tested**: 1,275
- **Issues Found**: 11 vulnerabilities
- **Severity Breakdown**:
  - Critical: 1 issue (node-forge)
  - High: 3 issues (glob, node-forge, webpack-dev-server)
  - Medium: 7 issues

### Priority Fixes Needed:
1. **Critical**: Update node-forge (1.3.1 → 1.3.2)
2. **High**: Update webpack-dev-server (4.15.2 → 5.2.1)
3. **High**: Update glob (10.4.5 → 10.5.0)

---

## 🔧 How to Fix Vulnerabilities

### Automatic Fixes
```powershell
cd Frontend
snyk fix
```

### Manual Updates
```powershell
# Update specific packages
npm update node-forge
npm update glob
npm update webpack-dev-server

# Or update all dependencies
npm update
npm audit fix
```

### Backend Go Modules
```powershell
cd Backend\auth-service
go get -u golang.org/x/crypto@latest
go mod tidy
snyk test
```

---

## 📈 Snyk Dashboard

View detailed results at: **https://app.snyk.io/**

Dashboard features:
- Real-time vulnerability tracking
- Fix recommendations
- Dependency graphs
- Compliance reports
- Team collaboration

---

## 🔄 CI/CD Integration

### GitHub Actions Setup

1. Get your Snyk token:
   ```powershell
   snyk config get api
   ```

2. Add to GitHub Secrets:
   - Go to: Repository → Settings → Secrets → Actions
   - Create: `SNYK_TOKEN` with your token value

3. GitHub Actions workflow is ready at:
   `.github/workflows/snyk-security.yml`

4. Runs automatically on:
   - Every push to main/develop
   - Every pull request
   - Daily at 2 AM UTC
   - Manual trigger

---

## 📋 Severity Levels

| Level | Action Required | Timeline |
|-------|----------------|----------|
| **Critical** | Fix immediately | Same day |
| **High** | Fix soon | Within 1 week |
| **Medium** | Address | Within 1 month |
| **Low** | Optional | Quarterly |

---

## 🎯 Recommended Workflow

### Daily Development
```powershell
# Before committing
cd Frontend
snyk test

# Fix critical/high issues
snyk fix
```

### Weekly Review
```powershell
# Full scan with reports
.\run-snyk-tests.ps1 -Component all -GenerateReports

# Review HTML reports
# Fix priority vulnerabilities
```

### Monthly Maintenance
```powershell
# Monitor all projects
.\run-snyk-tests.ps1 -Component all -Monitor

# Update dependencies
cd Frontend
npm update
npm audit fix

# Backend updates
cd Backend\auth-service
go get -u ./...
go mod tidy
```

---

## 📚 Documentation

### Created Files:
1. **SNYK_SECURITY_TESTING.md** - Complete guide
2. **run-snyk-tests.ps1** - Automated test script
3. **.snyk** - Configuration policy
4. **.github/workflows/snyk-security.yml** - CI/CD workflow

### Resources:
- Snyk Dashboard: https://app.snyk.io/
- Documentation: https://docs.snyk.io/
- CLI Reference: https://docs.snyk.io/snyk-cli

---

## 🐛 Troubleshooting

### Snyk not found
```powershell
npm install -g snyk
```

### Authentication failed
```powershell
snyk auth
```

### Test fails on backend
```powershell
cd Backend\auth-service
go mod tidy
snyk test --file=go.mod
```

---

## ✅ Next Steps

1. **Fix Critical Issues** (Frontend node-forge)
   ```powershell
   cd Frontend
   snyk fix
   ```

2. **Run Full Scan**
   ```powershell
   .\run-snyk-tests.ps1 -Component all -GenerateReports
   ```

3. **Review Backend**
   ```powershell
   .\run-snyk-tests.ps1 -Component backend
   ```

4. **Setup Monitoring**
   ```powershell
   .\run-snyk-tests.ps1 -Component all -Monitor
   ```

5. **Add to CI/CD**
   - Add `SNYK_TOKEN` to GitHub Secrets
   - Push workflow file to repository

---

## 📞 Support

- **Snyk Support**: https://support.snyk.io/
- **Community**: https://community.snyk.io/
- **Status**: https://status.snyk.io/

---

**Current Status**: ✅ Snyk is installed and working
**First Scan**: ✅ Completed - 11 vulnerabilities found in Frontend
**Action Required**: Fix critical node-forge vulnerability
