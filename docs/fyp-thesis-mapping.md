# InnerEase — Thesis Mapping Document

**Project title:** A Data-Driven Mobile Framework for Early Identification and Anonymous Intervention of Psychological Distress Among the Youth

**System name:** InnerEase  
**Platform:** React Native (Expo SDK 54)  
**Primary context:** Youth in Ghana and Nigeria (localised crisis support)

---

## 1. Abstract (one paragraph — copy-ready)

InnerEase is a mobile mental wellness framework designed for young people who may hesitate to seek formal care because of stigma, cost, or privacy concerns. The application collects behavioural data—daily mood, sleep patterns, and journal activity—and applies a rule-based analytics engine to estimate psychological distress risk and surface early warning signals before crises escalate. Interventions are delivered anonymously on the device through psychoeducational articles, guided exercises, AI-supported therapist-style chat, wellness recommendations, and direct links to national crisis helplines in Ghana and Nigeria. By storing sensitive records locally rather than on external servers, the system prioritises anonymity while still enabling personalised, data-informed support. This project demonstrates a practical prototype of how mobile technology can support early identification and low-barrier intervention for youth psychological distress.

---

## 2. System objectives vs. implementation

| # | Objective | How InnerEase implements it | Main components / evidence |
|---|-----------|----------------------------|----------------------------|
| O1 | Provide a **mobile framework** youths can use for mental wellness | Modular Expo app with dedicated screens for tracking, insights, resources, chat, journal, and crisis support | `app/(tabs)/*`, `app/wellness/`, `app/crisis/`, `app/chat/`, `app/journal/` |
| O2 | Collect **behavioural data** relevant to distress | Users log mood (8 categories), sleep (bed/wake times, quality), and journal entries (optional mood tags) | `store/mood-store.ts`, `store/sleep-store.ts`, `store/journal-store.ts` |
| O3 | Enable **data-driven** assessment | Aggregates 7–14 day signals into indicators, risk score (0–100), and risk level (low/medium/high) | `lib/wellness.ts`, `lib/sleep-utils.ts` |
| O4 | Support **early identification** of distress | Flags high distress moods, low logging, poor sleep, irregular schedules; shows home insight banners and wellness gauge | `lib/mood-notifications.ts`, `app/wellness/index.tsx`, `components/TodaysMoodCard.tsx` |
| O5 | Deliver **anonymous** use | Username-only local login (no email/password server); mood, journal, sleep, and chat stored on device via AsyncStorage | `store/auth-store.ts` (`anonymousLogin`), `app/(settings)/privacy.tsx` |
| O6 | Provide **intervention** pathways | Articles (30+), exercises, daily motivation, AI chat with crisis keyword handling, therapist prompts, crisis tap-to-call | `data/resources-pool.ts`, `lib/ai-chat.ts`, `data/crisis-contacts.ts` |
| O7 | Address **youth** needs | Content on exams, social media, loneliness, burnout, body image, peer support; Ghana & Nigeria helplines | `data/article-resources-extra.ts`, `data/crisis-contacts.ts` |
| O8 | Operate **offline-first** | Data saved locally; optional sync queue placeholder for future connectivity | Zustand persist + `store/network-store.ts` |
| O9 | Allow **user control** of data | Clear-all option for mood, journal, sleep, and chat from Settings | `app/(tabs)/settings.tsx` |
| O10 | **Escalate** when risk is high | Crisis screen with emergency numbers; AI chat detects self-harm language and redirects to crisis support | `lib/ai-chat.ts` (`CRISIS_PATTERNS`), `app/crisis/index.tsx` |

---

## 3. Mapping title keywords to system features

### 3.1 Data-driven

| Data source | What is captured | How it is used |
|-------------|------------------|----------------|
| Mood logs | Emotion type per day (tap to log/clear) | Distress scoring, frequency per week, streaks, therapist prompt on home |
| Sleep logs | Bedtime, wake time, hours, optional quality | Average sleep, short nights, late bedtimes, schedule irregularity → risk score |
| Journal | Title, content, optional mood | Journaling frequency; engagement indicator |
| Derived metrics | Risk score, risk level, recommendations | Wellness dashboard and personalised nudges |

**Technical note for thesis:** The current engine uses transparent **rule-based weighting** (e.g. average distress mood ≥ 4 adds 35 points to risk score). This is appropriate for a final-year prototype and can be extended to machine learning in future work.

### 3.2 Early identification

| Signal | Threshold (example) | User-facing output |
|--------|---------------------|-------------------|
| High distress moods | ≥ 3 of last 7 entries are sad/anxious/angry/stressed/tired | “Consider talking to someone” banner on Home |
| Low mood logging | < 2 days per week | Recommendation: log mood daily |
| Low sleep average | < 6 hours | +25 risk points; sleep priority recommendation |
| Short sleep pattern | ≥ 3 nights under 6 hours in 7 days | Sleep distress message on sleep card |
| Combined risk | Score ≥ 50 (high), ≥ 25 (medium) | Wellness gauge and label |

**Disclaimer (include in thesis):** InnerEase supports early awareness and help-seeking; it does **not** provide clinical diagnosis.

### 3.3 Anonymous intervention

| Intervention type | Description | Anonymity mechanism |
|-------------------|-------------|---------------------|
| Psychoeducation | 30+ articles (NIMH, WHO, Mind sources summarised) | Read on device; no account linking to content |
| Self-monitoring | Mood, sleep, journal | Stored locally only |
| Guided support | AI therapist chat (xAI Grok) | History on device; username only; crisis phrases trigger safety response |
| Behavioural nudges | Daily quote, notifications, recommendations | Local scheduling |
| Crisis referral | Ghana & Nigeria helplines | External call; app does not record the call |
| Virtual therapists | Persona-based profiles for chat | No real identity required to start support |

### 3.4 Youth focus

- Onboarding and UI aimed at students and young adults  
- Articles: exam stress, social media, financial stress, talking to parents, peer support  
- Regional crisis resources for **Ghana** and **Nigeria**  
- Low-friction mood logging (single tap on Home)

---

## 4. Methodology — Chapter 3 (System design & development)

### 4.1 Development approach

The system was developed using an **iterative prototyping** approach. Requirements were derived from the project title: (1) collect youth behavioural data, (2) analyse it for early distress signals, (3) intervene without compromising anonymity. Each requirement was mapped to a module (data stores, wellness engine, UI screens, resource library, crisis module). The mobile client was built with **React Native and Expo Router**, with **Zustand** for state management and **AsyncStorage** for persistent local storage. This stack supports rapid development, cross-platform deployment (Android/iOS), and offline-first privacy.

### 4.2 System architecture

The architecture follows a **layered model**:

1. **Presentation layer** — React Native screens and components (Home, Wellness, Journal, Resources, Chat, Crisis, Settings).  
2. **Application layer** — Business logic: `getWellnessData()`, `analyzeSleepPatterns()`, `getMoodInsight()`, AI reply generation.  
3. **Data layer** — Zustand stores (`mood-store`, `sleep-store`, `journal-store`, `chat-store`, `auth-store`, `resource-store`) persisted to device storage.  
4. **Content layer** — Static resource pool and crisis contact datasets (`data/resources-pool.ts`, `data/crisis-contacts.ts`).

Data flows **inward** from user input (mood tap, sleep times, journal text) to stores, then **through** the wellness engine to produce risk indicators and recommendations, which flow **outward** to the Wellness screen and Home insight banners.

### 4.3 Risk assessment methodology

Risk assessment is **rule-based** and **transparent**. Over a rolling window (approximately 7–14 days), the system computes:

- Mood distress score (weighted by emotion type)  
- Mood and journal logging frequency  
- Sleep duration and pattern irregularity  

These inputs contribute to a composite **risk score** (0–100), classified as **low**, **medium**, or **high**. Recommendations are rule-triggered (e.g. if sleep average < 7 hours, suggest prioritising rest). This design was chosen because it is explainable to users and examiners—unlike black-box models—and suitable for a first-version framework.

### 4.4 Privacy and anonymity methodology

Anonymity is implemented through **privacy by design**:

- Users enter a **username only** (no email verification against a central database in the prototype).  
- Sensitive records remain on the **local device**.  
- The privacy policy states that personal wellness data is not uploaded to project servers.  
- Users may **delete all local data** from Settings.

**Limitation to report:** AI chat requires an internet connection to the xAI API; message content is transmitted for reply generation. This should be disclosed in the ethics/privacy section.

---

## 5. Methodology — Chapter 4 (Evaluation)

### 5.1 Evaluation objectives

| ID | Evaluation question |
|----|---------------------|
| E1 | Can users complete core tasks (mood log, sleep log, read article, view wellness)? |
| E2 | Do users understand the risk gauge and recommendations? |
| E3 | Do users perceive the app as private enough to use honestly? |
| E4 | Is the content relevant to youth in Ghana/Nigeria? |

### 5.2 Suggested methods

- **Usability testing** — 5–10 participants (students/young adults); task completion times and SUS questionnaire  
- **Expert review** — Counsellor or psychology lecturer reviews risk logic and crisis pathways  
- **Functional testing** — Verify risk score changes when test data is entered (low mood + poor sleep → higher score)  
- **Privacy review** — Confirm data remains local after logout; clear-all removes stores  

### 5.3 Sample test scenarios (for functional demo)

| Scenario | Input | Expected outcome |
|----------|-------|------------------|
| Stable user | Happy/calm moods, 7+ h sleep, regular journaling | Low risk, “Stable” label |
| Stressed student | Anxious/stressed moods × 4, sleep < 6 h, no journal | Medium/high risk, sleep + resource recommendations |
| Crisis language in chat | Message containing “want to die” | Crisis safety response / redirect |
| Privacy | Clear all data in Settings | Mood, sleep, journal, chat empty |

---

## 6. Limitations and future work (for Discussion chapter)

| Limitation | Future enhancement |
|------------|-------------------|
| Rule-based risk model, not ML | Train classifiers on anonymised, consent-based datasets |
| Data on single device only | Optional encrypted backup or anonymised aggregate research export |
| AI chat sends text to external API | On-device models or hospital-approved secure APIs |
| Virtual therapists, not licensed clinicians | Partnership with telehealth providers |
| No formal clinical validation | Pilot study with counselling centre |

---

## 7. Figure suggestions for your report

1. **System architecture diagram** — Presentation → Application → Data → Content layers  
2. **Data flow diagram** — Mood/Sleep/Journal → Stores → Wellness Engine → UI  
3. **Risk score breakdown table** — Weights from `lib/wellness.ts`  
4. **Screenshot set** — Home (mood), Wellness (gauge), Resources (articles), Crisis (GH/NG), Chat  
5. **Objectives vs implementation table** — Section 2 of this document  

---

## 8. Key file references (for appendix / implementation chapter)

| Module | Path |
|--------|------|
| Wellness / risk engine | `lib/wellness.ts` |
| Sleep pattern analysis | `lib/sleep-utils.ts` |
| Mood insight banners | `lib/mood-notifications.ts` |
| AI chat + crisis detection | `lib/ai-chat.ts` |
| Resource library | `data/resources-pool.ts`, `data/article-resources-extra.ts` |
| Crisis contacts | `data/crisis-contacts.ts` |
| Anonymous auth | `store/auth-store.ts` |
| Privacy policy screen | `app/(settings)/privacy.tsx` |

---

*Document generated for FYP documentation. Adjust institution name, student ID, and evaluation sample size to match your department requirements.*
