# How to Get Cypress Test Videos

## ✅ Quick Steps to Generate Videos

### 1. Make sure your React app is running
```bash
# In one terminal
npm start
```

### 2. Run Cypress tests (in another terminal)
```bash
# This will generate videos
npx cypress run
```

### 3. Find your videos
Videos are saved in: **`cypress/videos/`**

Each test file gets its own video:
- `cypress/videos/all_pages.cy.js.mp4`
- `cypress/videos/user_flows.cy.js.mp4`
- `cypress/videos/component_tests.cy.js.mp4`

## 🎬 Video Recording Settings

Your `cypress.config.js` is already configured:
```javascript
video: true,                    // ✅ Enabled
videosFolder: 'cypress/videos', // ✅ Save location
videoCompression: 32,           // ✅ Compression level
```

## 🐛 Troubleshooting

### Problem: No videos folder created

**Solution:** Videos are ONLY created when you run:
```bash
npx cypress run
```

They are NOT created with:
```bash
npx cypress open  # Interactive mode doesn't save videos by default
```

### Problem: Videos folder is empty

**Reasons:**
1. Tests didn't run completely (crashed/stopped)
2. Used `cypress open` instead of `cypress run`
3. All tests were skipped

**Solution:**
```bash
# Make sure React is running on http://localhost:3000
npm start

# Then run (in another terminal)
npx cypress run --spec "cypress/e2e/all_pages.cy.js"
```

### Problem: Chrome crashed error

**Solutions:**
1. **Try Firefox:**
   ```bash
   npx cypress run --browser firefox
   ```

2. **Try Electron (default):**
   ```bash
   npx cypress run --browser electron
   ```

3. **Run in headed mode to see what's happening:**
   ```bash
   npx cypress run --headed --browser chrome
   ```

## 📹 Force Video Recording in Interactive Mode

If you want videos even with `cypress open`:

1. Run interactive mode
2. Click "Run all specs"
3. Videos will be saved

Or use this command:
```bash
npx cypress run --headed
```
This shows the browser AND saves videos!

## ✅ Recommended Commands

### Best for generating videos:
```bash
# Run all tests, save videos
npm run test:e2e
```

### Watch tests AND save videos:
```bash
npm run test:e2e:headed
```

### Run specific test with video:
```bash
npx cypress run --spec "cypress/e2e/all_pages.cy.js"
```

### Different browsers:
```bash
# Chrome
npx cypress run --browser chrome

# Firefox  
npx cypress run --browser firefox

# Edge
npx cypress run --browser edge
```

## 📂 Expected Output

After running `npx cypress run`, you should see:

```
cypress/
├── videos/
│   ├── all_pages.cy.js.mp4        ← Video of page tests
│   ├── user_flows.cy.js.mp4       ← Video of flow tests
│   └── component_tests.cy.js.mp4  ← Video of component tests
└── screenshots/
    └── (only on test failures)
```

## 🎥 Video Details

- **Format**: MP4
- **Compression**: Level 32 (good quality, reasonable size)
- **Frame rate**: 10 fps (default)
- **Resolution**: 1280x720 (from config)

## 💡 Tips

1. **Videos are created PER spec file**, not per test
2. One video shows ALL tests in that file running
3. Videos show:
   - Browser window
   - All clicks and typing
   - Page navigation
   - Assertions (green ✓ or red ✗)

4. **Check the videos after tests complete**:
   ```bash
   open cypress/videos/
   ```

## 🚀 Quick Test

Run this single command to test everything:

```bash
# Start React (if not running)
npm start

# In another terminal - run ONE test file
npx cypress run --spec "cypress/e2e/all_pages.cy.js"

# Check the video was created
ls -la cypress/videos/
```

You should see: `all_pages.cy.js.mp4`

## ⚡ Common Issues

### Issue: "We detected that the Chrome browser process closed unexpectedly"

**Fix 1:** Use a different browser
```bash
npx cypress run --browser firefox
```

**Fix 2:** Update Cypress
```bash
npm install --save-dev cypress@latest
```

**Fix 3:** Clear Cypress cache
```bash
npx cypress cache clear
npx cypress install
```

### Issue: Tests pass but no video

**Check:**
1. Did you use `cypress run` (not `cypress open`)?
2. Did tests complete successfully?
3. Check the terminal output - does it say "video"?

## 📊 Verify Video Recording

Run this test command:
```bash
npx cypress run --spec "cypress/e2e/all_pages.cy.js" --config video=true
```

Terminal should show:
```
(Video) - Started processing:  Compressing to 32 CRF
(Video) - Finished processing: /path/to/cypress/videos/all_pages.cy.js.mp4
```

If you see this ✅ video was created!
If you don't see this ❌ check the terminal for errors

## 🎬 Next Steps

1. Run: `npm start` (in terminal 1)
2. Run: `npx cypress run` (in terminal 2)
3. Open: `cypress/videos/` folder
4. Play: the `.mp4` files

Videos will show your entire test suite running automatically! 🚀
