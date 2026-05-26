# Task: Implement User Authentication and Profile System

## Summary
Implemented a complete user authentication and profile system for the Italian Driving License (Patente B) exam prep app.

## Files Created

### 1. Auth Utility (`src/lib/auth.ts`)
- `hashPassword()` - Uses Node.js crypto scryptSync with random salt
- `verifyPassword()` - Uses timingSafeEqual for secure comparison
- `generateToken()` - HMAC-signed base64 token with timestamp
- `verifyToken()` - Validates signature and checks 30-day expiry

### 2. API Routes
- `src/app/api/auth/register/route.ts` - POST: Creates user with hashed password, empty UserProgress, returns token
- `src/app/api/auth/login/route.ts` - POST: Verifies credentials, returns token
- `src/app/api/auth/me/route.ts` - GET: Returns current user info from token
- `src/app/api/auth/logout/route.ts` - POST: Clears auth cookie
- `src/app/api/progress/sync/route.ts` - POST: Saves progress state to UserProgress table
- `src/app/api/progress/load/route.ts` - GET: Loads user progress from DB
- `src/app/api/quiz-history/route.ts` - POST/GET: Saves and retrieves quiz history

### 3. UI Components
- `src/components/quiz/AuthScreen.tsx` - Login/Register with tabs, Italian color accents, guest mode
- `src/components/quiz/ProfileScreen.tsx` - User profile with stats dashboard, quiz history, avatar

## Files Modified

### 1. Prisma Schema (`prisma/schema.prisma`)
- Replaced dummy User/Post with: User, QuizHistory, UserProgress models
- Ran `bun run db:push` successfully

### 2. Zustand Store (`src/lib/store.ts`)
- Added auth state: user, token, isAuthenticated, isLoadingAuth
- Added auth actions: setUser, logout, setIsLoadingAuth
- Added sync actions: syncToServer, loadFromServer, saveQuizHistory
- Extended Screen type with 'login' | 'profile'
- Added user/token to partialize for localStorage persistence
- Quiz completion auto-saves to QuizHistory and syncs progress when authenticated

### 3. Translations (`src/lib/data/translations.ts`)
- Added 30+ auth/profile translation keys in both Italian and Spanish

### 4. Main Page (`src/app/page.tsx`)
- Added AuthScreen and ProfileScreen rendering
- Token verification on app load
- Auto-redirects invalid tokens

### 5. HomeScreen (`src/components/quiz/HomeScreen.tsx`)
- Profile button in nav when authenticated
- Welcome banner with user name when authenticated
- Register prompt banner for guests

### 6. SettingsScreen (`src/components/quiz/SettingsScreen.tsx`)
- Logout button when authenticated
- Login button when guest

## Testing Results
- All API endpoints tested and working via curl
- ESLint passes with 0 errors, 0 warnings
- Dev server compiles without errors
