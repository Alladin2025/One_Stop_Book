# GitHub Actions Snyk Setup Guide

## 🎯 Goal
Set up automatic Snyk security testing that runs on every push to GitHub.

---

## ⚡ Quick Setup (5 minutes)

### Step 1: Get Your Snyk Token

1. Go to: https://app.snyk.io/account
2. Scroll down to "Auth Token" or "API Token" section
3. Click "Click to show" or copy the token
4. **Copy the entire token** (starts with something like `a1b2c3d4-...`)

### Step 2: Add Token to GitHub Secrets

1. Go to your GitHub repository:
   ```
   https://github.com/Alladin2025/One_Stop_Book
   ```

2. Click **Settings** (top right of repo)

3. In left sidebar, click **Secrets and variables** → **Actions**

4. Click **"New repository secret"** button

5. Add the secret:
   - **Name**: `SNYK_TOKEN`
   - **Value**: Paste your Snyk token here
   - Click **"Add secret"**

### Step 3: Push the Workflow File

```powershell
# In your project root
cd C:\Users\HP\OneDrive\Desktop\One_stop_book

# Add the workflow file
git add .github/workflows/snyk-security.yml

# Commit
git commit -m "ci: Add Snyk security scanning to CI/CD pipeline"

# Push to GitHub
git push origin main
```

### Step 4: Verify It's Working

1. Go to: https://github.com/Alladin2025/One_Stop_Book/actions

2. You should see "Snyk Security Scan" workflow running

3. Click on it to see the progress

---

## 🔄 What Happens Now

### Automatic Triggers:

✅ **Every push to main/develop**
```powershell
git push origin main
# → Snyk automatically scans your code
```

✅ **Every Pull Request**
```powershell
# Create PR on GitHub
# → Snyk checks before allowing merge
```

✅ **Daily at 2 AM UTC** (7:30 AM IST)
```
# Runs automatically to catch new vulnerabilities
```

✅ **Manual trigger anytime**
```
# Go to Actions tab → Snyk Security Scan → Run workflow
```

---

## 📊 What Gets Tested Automatically

### 1. Frontend (React/npm)
- ✅ package.json dependencies
- ✅ Vulnerability detection
- ✅ Fix recommendations

### 2. Backend (Go microservices)
- ✅ auth-service go.mod
- ✅ booking-service go.mod
- ✅ facility-service go.mod
- ✅ api-gateway go.mod

### 3. Docker Containers
- ✅ All 4 service Docker images
- ✅ Base image vulnerabilities
- ✅ Security best practices

### 4. Infrastructure
- ✅ docker-compose.yml security
- ✅ Configuration issues

---

## 🚦 Workflow Behavior

### On Push/PR:
```yaml
# If critical/high vulnerabilities found:
❌ Build fails
❌ PR cannot be merged (if configured)
📧 Team gets notification

# If only medium/low vulnerabilities:
✅ Build passes with warnings
⚠️ Issues logged for review
```

### Current Configuration:
- **Fails on**: High and Critical severity
- **Warns on**: Medium and Low severity
- **Reports sent to**: Snyk dashboard + GitHub Actions

---

## 🎯 Example Workflow

### Developer's Typical Day:

1. **Write code locally**
   ```powershell
   # Make changes to code
   ```

2. **Test locally (optional but recommended)**
   ```powershell
   cd Frontend
   snyk test
   ```

3. **Commit and push**
   ```powershell
   git add .
   git commit -m "feature: Add new booking feature"
   git push origin main
   ```

4. **GitHub Actions automatically:**
   - ✅ Runs Snyk scan
   - ✅ Tests all components
   - ✅ Reports to dashboard
   - ✅ Blocks if critical issues found

5. **View results**
   - GitHub: https://github.com/Alladin2025/One_Stop_Book/actions
   - Snyk: https://app.snyk.io/

---

## 📧 Notifications

### Email Alerts (Snyk Dashboard):
1. Go to: https://app.snyk.io/manage/notifications
2. Enable:
   - ✅ Weekly summary
   - ✅ New critical vulnerabilities
   - ✅ Fix available alerts

### GitHub Notifications:
- ✅ PR checks status
- ✅ Action run results
- ✅ Failure notifications

---

## 🔧 Customization Options

### Change Severity Threshold:

Edit `.github/workflows/snyk-security.yml`:

```yaml
# Current: Fails on high and critical
args: --severity-threshold=high

# Options:
args: --severity-threshold=critical  # Only fail on critical
args: --severity-threshold=medium    # Fail on medium+
args: --severity-threshold=low       # Fail on all
```

### Disable Specific Scans:

Comment out jobs you don't need:

```yaml
jobs:
  # snyk-frontend:    # Disable frontend scan
  #   ...
  
  snyk-backend:       # Keep backend scan
    ...
```

### Add Slack Notifications:

```yaml
- name: Notify Slack
  if: failure()
  uses: 8398a7/action-slack@v3
  with:
    status: ${{ job.status }}
    webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

---

## 🐛 Troubleshooting

### Issue: "SNYK_TOKEN not found"
**Solution**: 
1. Verify secret name is exactly `SNYK_TOKEN` (case-sensitive)
2. Check you added it in Settings → Secrets → Actions
3. Try removing and re-adding the secret

### Issue: Workflow doesn't run
**Solution**:
1. Check workflow file is in `.github/workflows/` folder
2. Ensure it's pushed to GitHub: `git push origin main`
3. Check Actions are enabled: Settings → Actions → General

### Issue: Build always fails
**Solution**:
1. Check severity threshold: `--severity-threshold=high`
2. Fix vulnerabilities locally first: `snyk fix`
3. Or temporarily use: `--severity-threshold=critical`

### Issue: Too many notifications
**Solution**:
1. Snyk Dashboard → Settings → Notifications
2. Disable "Low severity" alerts
3. Set "Weekly summary" instead of immediate alerts

---

## ✅ Verification Checklist

After setup, verify:

- [ ] SNYK_TOKEN added to GitHub Secrets
- [ ] Workflow file pushed to repository
- [ ] Actions enabled in repository settings
- [ ] First workflow run completed
- [ ] Results visible in Actions tab
- [ ] Projects visible on Snyk dashboard
- [ ] Email notifications configured

---

## 📊 Success Metrics

### After 1 Week:
- [ ] All critical vulnerabilities fixed
- [ ] High severity issues addressed
- [ ] Team familiar with workflow
- [ ] Zero security-related deployment blocks

### After 1 Month:
- [ ] Automated security checks routine
- [ ] Vulnerability trends decreasing
- [ ] Dependency updates regular
- [ ] Security posture improved

---

## 🚀 Advanced: Branch Protection Rules

### Require Snyk Check Before Merge:

1. Go to: Repository Settings → Branches

2. Add rule for `main` branch

3. Enable:
   - ✅ Require status checks to pass
   - ✅ Select "Snyk Security Scan"
   - ✅ Require branches to be up to date

Now PRs **cannot be merged** if Snyk finds critical issues!

---

## 📚 Quick Reference

### GitHub URLs:
- Repository: https://github.com/Alladin2025/One_Stop_Book
- Actions: https://github.com/Alladin2025/One_Stop_Book/actions
- Settings: https://github.com/Alladin2025/One_Stop_Book/settings
- Secrets: https://github.com/Alladin2025/One_Stop_Book/settings/secrets/actions

### Snyk URLs:
- Dashboard: https://app.snyk.io/
- Account: https://app.snyk.io/account
- Projects: https://app.snyk.io/org/YOUR_ORG/projects

### Commands:
```powershell
# Push workflow
git add .github/workflows/snyk-security.yml
git commit -m "ci: Add Snyk security scanning"
git push origin main

# View local logs
gh run list  # If GitHub CLI installed
gh run view  # View specific run
```

---

## 🎓 Next Steps

1. ✅ Complete the 3-step setup above
2. ✅ Push a test commit to trigger workflow
3. ✅ Review results in Actions tab
4. ✅ Fix any critical vulnerabilities
5. ✅ Configure notifications
6. ✅ Add branch protection rules (optional)
7. ✅ Train team on workflow

---

**Setup Time**: ~5 minutes
**Benefit**: Automatic security scanning forever!

**Questions?** Check the full guide in `SNYK_SECURITY_TESTING.md`
