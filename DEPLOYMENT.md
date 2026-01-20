# Firebase Deployment Instructions

## Setup Complete ✅

Your Mokla website is now ready for Firebase deployment with the following changes:

### 1. Admin Password Changed
- **New Password**: `mokila2026`
- **Old Password**: `1234` (removed)

### 2. Firebase Configuration Added
- `firebase.json` - Firebase hosting configuration
- `.firebaserc` - Project configuration
- `.gitignore` - Excludes build files and Firebase cache

### 3. Build System Ready
- Project built successfully in `dist/` folder
- Deploy script added to package.json

## Next Steps (Manual):

### 1. Create Firebase Project
```bash
# Go to https://console.firebase.google.com/
# Click "Create a project"
# Name it "mokila-website" or your preferred name
```

### 2. Login to Firebase CLI
```bash
firebase login
```

### 3. Initialize Firebase Project
```bash
firebase init hosting
# Select existing project or create new one
# Choose 'dist' as public directory
# Configure as single-page app: Yes
# Don't overwrite index.html
```

### 4. Deploy to Firebase
```bash
npm run deploy
```

## Alternative Quick Deploy:
```bash
firebase deploy --only hosting
```

## Project Structure:
- **Build Output**: `dist/` folder
- **Source**: React TypeScript app with Vite
- **Admin Access**: Use password `mokila2026`

Your website will be available at: `https://your-project-id.web.app`

## Environment Variables:
Make sure to set your `GEMINI_API_KEY` in Firebase hosting environment or use Firebase Functions for server-side API calls.