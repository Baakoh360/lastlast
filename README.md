# 🧘‍♀️ InnerEase - Mental Wellness Companion

[![Expo](https://img.shields.io/badge/Expo-SDK%2054-blue.svg)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React%20Native-0.81-green.svg)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)

A beautiful, feature-rich mental health and wellness mobile application built with Expo and React Native.

## ✨ Features

### 🏠 Home Dashboard
- Personalized greeting based on time of day
- Quick mood tracking
- Featured therapists carousel
- Mental health resources
- Emergency support button
- Quick actions for journaling and resources

### 👥 Find Therapists
- Browse professional therapists
- View specializations and ratings
- Book sessions
- Direct messaging with therapists

### 📖 Mood Journal
- Daily mood tracking
- Private journal entries
- Mood history and patterns
- Emotional insights

### 📚 Resources Library
- Articles and guides
- Videos and audio content
- Breathing exercises
- Crisis support information

### ⚙️ Settings
- Light/Dark theme toggle
- Notification preferences
- Privacy settings
- Account management
- Help & Support

## 🚀 Quick Start

### Prerequisites

- Node.js 20.19.x or higher
- npm or yarn
- Expo CLI
- iOS Simulator (Mac only) or Android Emulator
- Expo Go app (for physical device testing)

### Installation

1. **Clone and navigate to the project**
   ```bash
   cd innerease-final--main
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npx expo start
   ```

4. **Run on your preferred platform**
   - Press `a` for Android emulator
   - Press `i` for iOS simulator (Mac only)
   - Press `w` for web browser
   - Scan QR code with Expo Go app for physical device

### Alternative Commands

```bash
# Start with cache cleared
npm run reset

# Run on specific platform
npm run android
npm run ios
npm run web
```

## 📱 App Structure

```
app/
├── _layout.tsx                 # Root layout with navigation
├── index.tsx                   # Entry point
├── (splash)/                   # Splash screen
├── (onboarding)/              # First-time user flow
│   ├── index.tsx              # Welcome
│   ├── get-started.tsx        # Introduction
│   ├── features.tsx           # Feature showcase
│   └── mood-tracking.tsx      # Mood tracking intro
├── (auth)/                    # Authentication
│   ├── index.tsx
│   └── login.tsx
├── (tabs)/                    # Main app (Bottom Navigation)
│   ├── _layout.tsx            # Tab navigation config
│   ├── index.tsx              # Home/Dashboard
│   ├── therapists.tsx         # Therapist directory
│   ├── journal.tsx            # Journal entries
│   ├── resources.tsx          # Resources library
│   └── settings.tsx           # App settings
├── therapist/[id].tsx         # Therapist profile
├── chat/[id].tsx              # Chat screen
├── resource/[id].tsx          # Resource detail
└── journal/
    ├── [id].tsx               # View entry
    └── new.tsx                # Create entry
```

## 🎨 Design System

### Theme
- Dynamic light/dark mode
- Consistent color palette
- Smooth transitions
- Accessible contrast ratios

### Components
- **Card**: Reusable card component
- **Button**: Styled buttons with variants
- **MoodSelector**: Interactive mood picker
- **TherapistCard**: Therapist display card
- **ResourceCard**: Resource display card
- **EmergencyButton**: Crisis support button
- **OfflineIndicator**: Network status indicator

### Color Palette

**Light Mode:**
- Primary: `#6B46C1` (Purple)
- Background: `#FFFFFF`
- Surface: `#F7FAFC`
- Text: `#1A202C`

**Dark Mode:**
- Primary: `#9F7AEA` (Light Purple)
- Background: `#1A202C`
- Surface: `#2D3748`
- Text: `#F7FAFC`

## 🔧 Technology Stack

### Core
- **Expo SDK 54** - Development platform
- **React Native 0.81** - Mobile framework
- **TypeScript 5.9** - Type safety
- **Expo Router 6.0** - File-based routing

### State Management
- **Zustand** - Lightweight state management
- **AsyncStorage** - Local persistence

### UI & Styling
- **Lucide React Native** - Icon library
- **React Native SVG** - Vector graphics
- **Expo Linear Gradient** - Gradient backgrounds
- **React Native Safe Area Context** - Safe area handling

### Features
- **Expo Notifications** - Push notifications
- **Expo Linking** - Deep linking
- **NetInfo** - Network connectivity monitoring
- **Expo Splash Screen** - Splash screen management
- **Expo Status Bar** - Status bar control

## 📦 Project Structure

```
├── app/                       # App screens (Expo Router)
├── components/                # Reusable UI components
├── store/                     # Zustand state stores
├── utils/                     # Utility functions
├── mocks/                     # Mock data
├── assets/                    # Images, fonts, etc.
├── babel.config.js           # Babel configuration
├── metro.config.js           # Metro bundler config
├── tsconfig.json             # TypeScript config
└── package.json              # Dependencies

```

## 🎯 Key Features Implementation

### Navigation Flow
```
Splash Screen
    ↓
Onboarding (First time) → Authentication → Main App
    ↓                          ↓
    Skip                    Login/Register
    ↓                          ↓
    └──────────────────────────┘
                 ↓
         Main App (Tabs)
```

### State Management
```typescript
// Theme Store
- colors, isDarkMode
- toggleTheme()
- setDarkMode()

// Auth Store
- user, isAuthenticated
- login(), logout()
- register()

// Mood Store
- moods, currentMood
- addMood()
- getRecentEntries()

// Journal Store
- entries
- addEntry(), updateEntry()
- deleteEntry()

// Notification Store
- settings
- scheduleNotifications()
- requestPermissions()
```

## 🔐 Environment & Configuration

The app uses:
- Local storage for data persistence
- No external API calls (uses mock data)
- Zustand for state management
- AsyncStorage for persistence

## 🎨 Customization

### Changing Theme Colors

Edit `store/theme-store.ts`:
```typescript
const lightColors = {
  primary: '#YOUR_COLOR',
  // ... other colors
};
```

### Adding New Screens

1. Create file in `app/` directory
2. Add navigation in `app/_layout.tsx`
3. Import and use components

### Adding New Components

1. Create file in `components/` directory
2. Export component
3. Import where needed

## 🐛 Troubleshooting

### App won't start
```bash
# Clear cache and restart
npx expo start --clear

# If still issues, reinstall
rm -rf node_modules
npm install
```

### Metro bundler errors
```bash
# Kill all Node processes
# Windows:
taskkill /F /IM node.exe
# Mac/Linux:
killall node

# Restart
npx expo start --clear
```

### Component import errors
- Check `@/` path alias is working
- Verify `babel.config.js` includes module-resolver
- Check `tsconfig.json` paths configuration

## 📱 Testing

### On Physical Device
1. Install Expo Go from App Store/Play Store
2. Start dev server: `npx expo start`
3. Scan QR code with:
   - Camera app (iOS)
   - Expo Go app (Android)

### On Emulator/Simulator
- **Android**: Press `a` after starting server
- **iOS**: Press `i` after starting server (Mac only)
- **Web**: Press `w` after starting server

## 🚢 Building for Production

### Android
```bash
# Configure app.json first
eas build --platform android
```

### iOS
```bash
# Configure app.json first  
# Requires Mac
eas build --platform ios
```

## 📄 License

This project is for educational purposes.

## 🤝 Contributing

This is a demonstration project. Feel free to fork and customize for your needs!

## 📧 Support

For issues or questions:
1. Check the troubleshooting section
2. Review Expo documentation
3. Check React Native documentation

## 🎉 Acknowledgments

- Expo team for the amazing framework
- React Native community
- Lucide for beautiful icons
- All open-source contributors

---

**Built with ❤️ using Expo and React Native**

Remember: This app is a demonstration project. For real mental health support, please consult qualified professionals.
