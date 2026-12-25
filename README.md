# PushPulse — Push-Up Statistics, Form Guide & Smart Coach

Precision athletic push-up trainer built with **React Native + Expo (TypeScript)** and **Expo Router**, 100% **Expo Go compatible** (managed workflow), local-only on device (zero sign-up), and fully bilingual (**English & Turkish**).

## Quick Start (Expo Go)

```bash
cd pushpulse
npm install
npx expo start
```

Scan the QR code with the **Expo Go** app on iOS or Android (or press `w` for web preview).

## Implemented Features

- **Dark-First Precision Athletic UI + Light Mode Toggle**: Deep Obsidian `#090B0E` & Electric Volt `#D4FF00` dark theme paired with an adaptive Daylight Light Mode (`#F4F6F9` & `#65A30D`), using `Barlow Condensed`, `Inter`, and `JetBrains Mono`.
- **Full Bilingual Support (EN / TR)**: Instant in-app language switching across all 4 tabs, modals, 12 exercise guides, muscle names, Smart Coach feed, and notification actions.
- **2-Step Local Onboarding & Data Portability**:
  - 100% on-device `AsyncStorage` persistence (no account required).
  - Step 1: Language, theme, daily & weekly rep targets.
  - Step 2: Preferred fallback workout time, quiet hours (`22:00–07:00`), and notification opt-in.
  - JSON & CSV export/import (`expo-file-system`, `expo-sharing`, `expo-document-picker`) and a **Load Demo Data (18 Days) / Reset** toggle in Settings.
- **Train (Live Counter)**:
  - Full-screen tap / nose-touch counter with anti-double-tap debounce (configurable `200–700ms`, default `350ms`).
  - Screen keep-awake (`expo-keep-awake`), native haptics (`expo-haptics`), and crisp audio tick per rep (`expo-audio` with bundled WAV assets).
  - Multi-set session tracking with configurable rest countdown timer (`+15s` / `Skip Rest`), undo `−1`, and quick Manual Set logging.
- **Library (12 Variations & Dual-View Biomechanics)**:
  - Beginner: Wall, Incline, Knee.
  - Intermediate: Standard, Wide, Diamond, Decline, Pike.
  - Advanced: Archer, Clap/Plyometric, Pseudo-Planche, One-Arm.
  - Dual-view animated biomechanical SVGs (Side Profile + Top-Down Hand Placement) with Play/Pause and `0.5x / 1.0x / 1.5x` speed controls, 5-axis Radar + Horizontal Bar muscle activation charts, form cues, common mistakes, and progression links.
- **Stats**:
  - Daily (7-day) and Weekly (8-week) rep volume bar charts with dashed goal line.
  - GitHub-style 12-week activity streak heatmap + current/best streak & lifetime totals.
  - Editable workout log (edit variation, reps, note, or delete with instant recalculation).
- **Coach (Smart Local Notifications)**:
  - Native on-device local notifications via `expo-notifications` with interactive **Snooze 1h** and **Start Workout** actions.
  - Auto-learned workout hour from the most recent 7–14 sessions (circular mean with manual fallback), quiet hours enforcement, max 2 nudges/day cap, streak-protection alerts, progressive-overload suggestions, in-app Coach feed, and an instant **Send Test Notification** trigger.
