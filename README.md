# Habit Tracker PWA

A mobile-first Progressive Web App for building and tracking daily habits. Built with Next.js, using localStorage for data persistence and featuring full offline support.

## Features

- **User Authentication**: Sign up and log in with email and password using bcryptjs encryption
- **Habit Management**: Create, edit, and delete habits with descriptions and custom colors
- **Daily Tracking**: Mark habits as complete for today and unmark if needed
- **Streak Calculation**: Automatic calculation of current streaks for each habit
- **Persistent State**: All data is stored locally using localStorage and persists across app reloads
- **Progressive Web App**: Installable on mobile devices and works offline
- **Responsive Design**: Mobile-first design that adapts to all screen sizes
- **Splash Screen**: Beautiful loading screen with 800-2000ms visibility for testing
- **Offline Support**: Full functionality when offline with automatic data sync

## Architecture

### Data Models

All data is stored in localStorage using JSON serialization.

**User**

```typescript
{
  id: string; // Unique user ID
  email: string; // User's email
  passwordHash: string; // Hashed password (bcryptjs)
  createdAt: string; // ISO timestamp
}
```

**Session**

```typescript
{
  userId: string; // Reference to user
  email: string; // User email
  expiresAt: string; // ISO timestamp (30 days)
}
```

**Habit**

```typescript
{
  id: string              // Unique habit ID
  userId: string          // Reference to user
  name: string            // Habit name
  description?: string    // Optional description
  frequency: daily
  color: string           // Hex color code
  createdAt: string       // ISO timestamp
  completedDates: string[] // Array of YYYY-MM-DD dates completed
}
```

### Routes

- `/` - Splash screen with session check (800-2000ms visibility)
- `/login` - Login form with email/password
- `/signup` - Signup form with email/password validation
- `/dashboard` - Main dashboard with habit management
- `/offline` - Offline fallback page

### Key Hooks

**useAuth()**

- Manages authentication state
- Methods: `signup()`, `login()`, `logout()`
- Returns: `session`, `isLoading`, `error`, `isAuthenticated`

**useHabits(userId)**

- Manages habit CRUD operations
- Methods: `createHabit()`, `updateHabit()`, `deleteHabit()`, `markComplete()`, `unmarkComplete()`
- Syncs with localStorage automatically

**useStreak(habit)**

- Calculates current streak
- Returns: `streak`, `isCompletedToday`
- Memoized for performance

## LocalStorage Structure

```javascript
// Users (array)
localStorage.getItem("habit_tracker_users");
// [{id, email, passwordHash, createdAt}]

// Current session
localStorage.getItem("habit_tracker_session");
// {userId, email, expiresAt}

// User habits (array)
localStorage.getItem("habit_tracker_habits");
// [{id, userId, name, description, color, createdAt, completedDates}]
```

## Development

### Setup

```bash
pnpm install
pnpm dev
```

The app will be available at `http://localhost:3000`

### Building

```bash
pnpm build
pnpm start
```

### Testing Splash Screen

The splash screen displays for 800-2000ms before redirecting:

- If authenticated: redirects to `/dashboard`
- If not authenticated: redirects to `/login`

### Testing PWA Installation

1. Open the app in a modern browser (Chrome, Edge, Safari)
2. Look for "Install app" option in the browser menu
3. Click to install as a PWA
4. The app will appear on your home screen

### Testing Offline Mode

1. Open DevTools (F12)
2. Go to Network tab
3. Check "Offline" checkbox
4. Navigate through the app - all features should work
5. All habits and progress are persisted locally

## Dependencies

- **next**: React framework with file-based routing
- **bcryptjs**: Password hashing and verification
- **uuid**: Unique ID generation for habits
- **date-fns**: Date manipulation utilities
- **next-pwa**: PWA plugin for Next.js

## Security Considerations

- Passwords are hashed using bcryptjs (10 rounds)
- Sessions expire after 30 days
- All data is stored client-side in localStorage
- No server communication for demo purposes
- Add HTTPS and backend API for production use

## Mobile-First Design

The app is designed mobile-first with:

- Flexible grid layouts that adapt from 320px+ width
- Touch-friendly buttons (44px+ minimum)
- Optimized spacing and typography
- Fast performance with minimal JavaScript

## Service Worker & Caching

The service worker (`/public/sw.js`) implements:

- **App Shell Caching**: Critical assets cached on install
- **Network First for Pages**: Fresh content when online, cached fallback when offline
- **Cache First for Static Assets**: Fast loading with network updates
- **Automatic Cache Updates**: Checks for updates every 60 seconds

## Browser Support

- Chrome/Edge 80+
- Firefox 75+
- Safari 15+
- Opera 67+

## Future Enhancements

- Backend API integration
- Cloud sync across devices
- Habit analytics and insights
- Social features and challenges
- Notifications and reminders
- Dark mode theme
- Multiple languages

## License

MIT
