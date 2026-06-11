# InnerEase — Project Overview

A detailed guide to what this project is, what it does, and how each part works.

---

## What Is InnerEase?

**InnerEase** is a mobile mental wellness app built for **youth** (late adolescence to young adulthood), with a focus on **Ghana and Nigeria**. It is part of a research project: *"Design and Evaluation of a Data-Driven Mobile Framework for Early Identification and Anonymous Intervention of Psychological Distress Among the Youth."*

The app has three main goals:

1. **Early identification** — Use mood, journal, and sleep data to spot patterns that may indicate distress.
2. **Anonymous support** — Let users engage without sharing real names, phone numbers, or other identifying information.
3. **Intervention** — Offer resources, AI chat, and crisis support based on the user’s data and needs.

---

## Core Concepts

### Anonymous by Design

- Users sign in with a **username only** (no email, phone, or real name).
- Data is stored **locally on the device** (AsyncStorage).
- Early identification logic runs **on-device** — no backend needed for core analytics.
- Conversations with the AI therapist are anonymous.

### Data-Driven Early Identification

The app collects:

- **Mood** — Daily check-ins (great / good / okay / bad / awful).
- **Journal** — Optional private entries.
- **Sleep** — Optional sleep duration and quality.

Over a rolling **14-day window**, it computes:

- Mood frequency and average distress score.
- Dominant mood and counts of “good” vs “bad” days.
- Sleep averages and variance.
- Journal frequency.

From this, it derives:

- A **risk level** (low / medium / high).
- A **wellness score** (0–100).
- **Recommendations** (e.g. “Consider talking to someone”, “Try a breathing exercise”).

### Not a Clinical Tool

- InnerEase is **not** a diagnostic tool.
- It does **not** replace professional mental health care.
- It supports awareness, self-care, and signposting to human and crisis services.

---

## App Flow & Screens

### 1. Splash Screen (`app/(splash)/index.tsx`)

- First screen when the app opens.
- Shows branding and loads initial state.
- Redirects to onboarding (first-time) or auth/main app.

### 2. Onboarding (`app/(onboarding)/`)

For first-time users:

- **Welcome** — Intro to the app.
- **Get Started** — Overview of features (therapists, journal, resources, 24/7 support).
- **Features** — More detail on anonymous chat, mood tracking, resources.
- **Mood Tracking** — Intro to the mood check-in.

### 3. Authentication (`app/(auth)/`)

- **Login** — Username-only sign-in.
- No password, email, or phone.
- Creates an anonymous user ID and stores it locally.

### 4. Main App (Tab Navigation)

Five main tabs:

| Tab | Screen | Purpose |
|-----|--------|---------|
| **Home** | `(tabs)/index.tsx` | Dashboard with mood gate, quick actions, therapists, resources, crisis card |
| **Therapists** | `(tabs)/therapists.tsx` | Browse therapists, search, filter by specialty |
| **Journal** | `(tabs)/journal.tsx` | Journal entries, emotional trend graph, streak stats |
| **Wellness** | `(tabs)/wellness.tsx` | Wellness insights, risk score, sleep logging, recommendations |
| **Settings** | `(tabs)/settings.tsx` | Theme, notifications, privacy, help, account |

---

## What Each Screen Does

### Home (`app/(tabs)/index.tsx`)

- **Mood gate** — Prompts daily mood check-in before using the app.
- **Daily quote modal** — Motivational quote (shown once per day).
- **Insight banners** — Based on mood patterns:
  - “Consider talking to someone” when distress is sustained.
  - “You’re on a great streak!” when patterns are positive.
- **Quick actions** — New journal entry, resources.
- **Featured therapists** — Carousel of therapists.
- **Wellness resources** — Articles, videos, exercises.
- **Crisis card** — Emergency support button.

### Therapists (`app/(tabs)/therapists.tsx`)

- Lists therapists with name, specialty, rating, availability.
- Search by name or specialty.
- Filter by specialty (Anxiety, Depression, CBT, etc.).
- Stats: number of therapists, average rating.
- Tapping a therapist opens their profile.

### Therapist Profile (`app/therapist/[id].tsx`)

- Bio, experience, rating, availability (24/7, every day).
- Specialties as tags.
- “Start Chat” — Opens anonymous AI chat with that therapist persona.

### Chat (`app/chat/[id].tsx`)

- Anonymous chat with an AI therapist.
- Messages stored locally per therapist.
- AI responds in a supportive way and can signpost to crisis services.
- Uses the therapist’s name for context.

### Journal (`app/(tabs)/journal.tsx`)

- **Stats** — Day streak, entry count, average mood.
- **New Entry CTA** — Opens journal editor.
- **Emotional Trend Graph** — Mood over the last 7 days.
- **Entry list** — Cards for each journal entry.

### Journal Entry View (`app/journal/[id].tsx`)

- View full entry (title, content, mood, tags, date).
- Edit or delete.

### New Journal Entry (`app/journal/new.tsx`)

- Create entry with title, content, tags.
- Optional mood and tags.

### Resources (`app/(tabs)/resources.tsx`)

- **Stats** — Counts of articles, videos, exercises.
- **Crisis card** — Emergency support.
- **Filters** — All, Articles, Videos, Audio, Exercises.
- **Resource cards** — Title, type, duration, source.

### Resource Detail (`app/resource/[id].tsx`)

- Full article, video, or exercise content.
- Source attribution (NIMH, Mayo Clinic, Mind, WHO).
- “Mark as completed” for progress tracking.
- Related resources.

### Wellness (`app/(tabs)/wellness.tsx`)

- **Indicators** — Mood frequency/week, avg sleep, journal frequency/week.
- **Risk gauge** — Visual risk level (low/medium/high).
- **Recommendations** — Tailored to risk and indicators.
- **Sleep logging** — Add sleep hours and notes.
- **Recent sleep** — Last 7 days.

### Settings (`app/(tabs)/settings.tsx`)

- **Profile** — Username, avatar.
- **Theme** — Light/dark mode.
- **Notifications** — On/off.
- **Privacy** — Privacy policy link.
- **Terms** — Terms of service link.
- **Help** — Support contact (phone, email).
- **About** — App info, contact.
- **Clear data** — Delete all local data.

---

## Data & State Management

### Stores (Zustand + AsyncStorage)

| Store | File | What It Holds |
|-------|------|---------------|
| **auth-store** | `store/auth-store.ts` | User (id, username), isAuthenticated |
| **theme-store** | `store/theme-store.ts` | Light/dark mode, colors |
| **mood-store** | `store/mood-store.ts` | Mood entries (date, mood) |
| **journal-store** | `store/journal-store.ts` | Journal entries (title, content, tags, timestamp) |
| **sleep-store** | `store/sleep-store.ts` | Sleep entries (date, hours, quality, note) |
| **resource-store** | `store/resource-store.ts` | Completed resource IDs, rotation logic |
| **chat-store** | `store/chat-store.ts` | Chat sessions per therapist (messages) |
| **notification-store** | `store/notification-store.ts` | Notification settings, scheduled reminders |
| **quote-store** | `store/quote-store.ts` | Whether today’s quote was shown |
| **onboarding-store** | `store/onboarding-store.ts` | Whether onboarding was completed |

### Data Sources

- **Mood, journal, sleep** — User input, stored locally.
- **Therapists** — `mocks/therapists.ts` (6 profiles).
- **Resources** — `data/resources-pool.ts` (articles, videos, audio, exercises from NIMH, Mayo Clinic, Mind, WHO).
- **Quotes** — `lib/daily-quotes.ts`.

---

## Early Identification Logic

### Wellness Computation (`lib/wellness.ts`)

1. **Inputs** — Mood, journal, sleep from the last 14 days.
2. **Indicators**:
   - Mood frequency per week.
   - Average mood distress score (0–4).
   - Journal frequency per week.
   - Average sleep hours.
   - Sleep variance.
3. **Risk score** (0–100):
   - Base 50.
   - Adjusted by mood, sleep, journal frequency.
4. **Risk level** — low (&lt;40), medium (40–64), high (≥65).
5. **Recommendations** — Based on risk and indicators (e.g. crisis, sleep, journal, resources).

### Mood-Based Prompts (`lib/mood-notifications.ts`)

- **Dominant mood** — Most frequent mood in last 14 days.
- **“Consider talking to someone”** — When dominant mood is bad/awful for 4+ days.
- **“Keep it up”** — When dominant mood is great/good for 4+ days.

---

## Key Components

| Component | Purpose |
|-----------|---------|
| **MoodSelector** | 5-option mood picker (great → awful) |
| **ResourceCard** | Resource preview with type, duration, source |
| **TherapistCard** | Therapist preview with name, specialty, rating |
| **JournalEntryCard** | Journal entry preview with title, mood, date |
| **EmergencyButton** | Opens modal with crisis helplines (Ghana, Nigeria) |
| **EmotionalTrendGraph** | Bar chart of mood over last 7 days |
| **DailyQuoteModal** | Daily motivational quote |
| **OfflineIndicator** | Shows when device is offline |

---

## Crisis & Emergency Support

### Emergency Button (`components/EmergencyButton.tsx`)

Opens a modal with:

- Ghana Mental Health Crisis (Psych Hub)
- Nigeria Mental Health Crisis
- Counselor Prince & Associates
- Ghana Emergency Services (193)
- Nigeria Emergency Services (199)

Each entry has a call button. Content is tailored for Ghana, Nigeria, and West Africa.

---

## Design System

### Theme

- **Forest** `#1E4D3A` — Primary, calm.
- **Terra** `#B85C38` — Accent.
- **Cream** `#FAF7F2` — Light background.
- **Dark** `#131D18` — Dark background.

### Patterns

- Full-bleed headers with decorative circles.
- Eyebrow labels + titles.
- Soft sage cards.
- Forest/terra accents.

---

## Tech Stack

- **Expo SDK 54** + **React Native**
- **TypeScript**
- **Expo Router** — File-based routing
- **Zustand** — State
- **AsyncStorage** — Persistence
- **Lucide React Native** — Icons
- **Expo Linear Gradient** — Gradients

---

## File Structure (Simplified)

```
app/
├── (splash)/          # Splash
├── (onboarding)/      # First-time flow
├── (auth)/            # Login
├── (tabs)/            # Home, Therapists, Journal, Wellness, Settings
├── (settings)/        # Privacy, Terms, Help, About
├── therapist/[id]     # Therapist profile
├── chat/[id]          # Chat screen
├── resource/[id]      # Resource detail
└── journal/
    ├── [id]           # View entry
    └── new            # Create entry

components/            # Reusable UI
store/                 # Zustand stores
lib/                   # Wellness, mood logic, quotes
data/                  # resources-pool
mocks/                 # therapists
```

---

## Summary

InnerEase is a **privacy-focused mental wellness app** for youth that:

1. Collects mood, journal, and sleep data locally.
2. Runs on-device logic to detect patterns and risk.
3. Offers tailored prompts, resources, and recommendations.
4. Provides anonymous AI chat with therapist personas.
5. Gives quick access to crisis helplines for Ghana and Nigeria.

It is designed as a **proof-of-concept** for combining data-driven early identification with anonymous intervention in a single mobile app.
