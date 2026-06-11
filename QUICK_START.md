# 🚀 InnerEase - Quick Start Guide

## ✅ Pre-Flight Checklist

Before starting, ensure you have:
- ✅ Node.js installed (v20.19+)
- ✅ npm installed
- ✅ All dependencies installed (`npm install` completed)
- ✅ No other Metro bundler running

## 📱 Start the App (3 Easy Steps)

### Step 1: Clear Cache & Start Server
```bash
npx expo start --clear
```

### Step 2: Choose Your Platform

**Option A: Physical Device (Recommended)**
- Install "Expo Go" from App Store or Google Play
- Scan the QR code shown in terminal or browser

**Option B: Android Emulator**
- Press `a` in the terminal
- Or run: `npx expo start --android`

**Option C: iOS Simulator** (Mac only)
- Press `i` in the terminal
- Or run: `npx expo start --ios`

**Option D: Web Browser**
- Press `w` in the terminal
- Or run: `npx expo start --web`

### Step 3: Explore!
Your app will automatically open and show:
1. **Splash Screen** → Beautiful animated loading
2. **Onboarding** → Welcome and features (first time only)
3. **Main App** → 5 tabs with full functionality

## 🎯 App Navigation

### Bottom Tabs (Main App)
```
🏠 Home       → Dashboard, mood tracking, quick actions
👥 Therapists → Browse and connect with therapists
📖 Journal    → Personal mood journal entries
📚 Resources  → Mental health articles and guides
⚙️ Settings   → Theme, notifications, preferences
```

### Screen Flow
```
Splash → Onboarding → Auth → Main App (Tabs)
```

## 🎨 Try These Features First

1. **Track Your Mood** (Home tab)
   - Tap on a mood emoji
   - See your mood history

2. **Browse Therapists** (Therapists tab)
   - Scroll through therapist cards
   - Tap to view profile details

3. **Create Journal Entry** (Journal tab)
   - Tap "+" button
   - Write your thoughts
   - Save and view later

4. **Toggle Dark Mode** (Settings tab)
   - Tap "Appearance"
   - Switch between light/dark
   - Watch the app transform!

5. **Explore Resources** (Resources tab)
   - Browse articles and videos
   - Filter by category
   - Read helpful content

## 🔧 Quick Fixes

### App Not Starting?
```bash
# 1. Clear everything
npx expo start --clear

# 2. Still not working? Restart:
npm install
npx expo start --clear
```

### "Cannot resolve module" Error?
```bash
# Clear cache and restart
npx expo start --clear
```

### Port Already in Use?
```bash
# Use a different port
npx expo start --port 8082
```

### Metro Bundler Stuck?
```bash
# Kill Node processes
# Windows:
taskkill /F /IM node.exe

# Mac/Linux:
killall node

# Then restart
npx expo start --clear
```

## 📊 What You'll See

### Splash Screen (2.5 seconds)
- Animated InnerEase logo
- Loading indicators
- Smooth transitions

### Onboarding (First Time Only)
- **Screen 1**: Welcome message
- **Screen 2**: Feature showcase
- **Screen 3**: Mood tracking introduction
- **Screen 4**: Get started button

### Main Dashboard
- Personalized greeting
- Mood selector
- Featured therapists
- Resource recommendations
- Quick action buttons
- Emergency support

## 🎯 Test Scenarios

### Scenario 1: New User Journey
1. Launch app → See splash
2. View onboarding screens
3. Skip to auth or main app
4. Explore all 5 tabs

### Scenario 2: Returning User
1. Launch app → See splash
2. Go straight to main app
3. Check mood history
4. Browse new resources

### Scenario 3: Dark Mode
1. Go to Settings tab
2. Toggle theme
3. Navigate through all screens
4. Observe consistent theming

## 📱 Device Testing

### On Your Phone
1. Open Expo Go app
2. Scan QR code from terminal
3. App loads automatically
4. Test all features
5. Try offline mode

### On Emulator
1. Start emulator first
2. Run `npx expo start`
3. Press `a` (Android) or `i` (iOS)
4. App opens in emulator

## 🎨 UI/UX Highlights

- ✨ Smooth animations
- 🎨 Beautiful color scheme
- 📱 Responsive design
- 🌓 Perfect dark mode
- 🔄 Intuitive navigation
- ⚡ Fast performance
- 💾 Data persistence

## 🔄 Development Workflow

### Making Changes
1. Edit any file in `app/` or `components/`
2. Save file
3. App reloads automatically (Fast Refresh)
4. See changes instantly

### Adding New Screen
1. Create file in `app/`
2. Add navigation in `app/_layout.tsx`
3. Import components
4. Style with theme colors

### Creating Component
1. Create in `components/`
2. Export component
3. Import where needed
4. Use theme colors from store

## 📚 Key Files to Know

```
app/(tabs)/_layout.tsx    → Bottom tab navigation
app/_layout.tsx           → Root navigation setup
store/theme-store.ts      → Theme colors & state
components/Card.tsx       → Reusable card
mocks/therapists.ts       → Sample data
```

## 🎯 Next Steps

After exploring the app:

1. **Customize Theme**
   - Edit `store/theme-store.ts`
   - Change colors to your brand

2. **Add Real Data**
   - Replace mock data in `mocks/`
   - Connect to your API

3. **Enhance Features**
   - Add more components
   - Implement authentication
   - Add analytics

4. **Deploy**
   - Build for production
   - Submit to App Store/Play Store

## 💡 Pro Tips

- **Reload App**: Shake device or press `R` in terminal
- **Developer Menu**: Shake device or press `D`
- **Clear Cache**: Use `--clear` flag
- **Network Issues**: Check `store/network-store.ts`
- **Theme Issues**: Check `store/theme-store.ts`

## 🎉 You're All Set!

Your InnerEase app is now running with:
- ✅ Complete navigation structure
- ✅ Beautiful UI with light/dark mode
- ✅ All 5 main tabs working
- ✅ Dynamic routing for details
- ✅ State management
- ✅ Data persistence
- ✅ Network monitoring
- ✅ Notification system

**Enjoy building! 🚀**

Need help? Check `README.md` for detailed documentation.
