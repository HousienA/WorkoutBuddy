# WorkoutBuddy

WorkoutBuddy is a cross-platform workout tracking app built with React Native and Expo, using Expo Router for navigation.

## Features

- Workout management with customizable templates (plan sets/reps/weights and organize by week).
- Live session tracking including a rest timer, auto duration tracking, and per-set logging.
- Analytics including weekly muscle percentage breakdown and progress/volume tracking, with charts rendered via `react-native-chart-kit`.
- Exercise search flow (route under `app/exercise/search.tsx`) with an `ExerciseService` layer and shared API constants.
- Offline-first persistence using `@react-native-async-storage/async-storage` through a dedicated `StorageService`.

## Tech stack

- Expo (SDK `~54.0.30`) + React Native (`0.81.5`) + React (`19.1.0`).
- Navigation: Expo Router (`expo-router/entry`).
- Storage: AsyncStorage (`@react-native-async-storage/async-storage`).
- Charts: `react-native-chart-kit` + `react-native-svg`.
- TypeScript (`~5.9.2`) + ESLint (`expo lint`).

## Getting started

### Prerequisites
- Node.js (LTS recommended).
- npm (or yarn/pnpm if you prefer, but commands below use npm).
- Expo Go on your phone if you want to run the project without building a custom dev client.

### Install
```bash
npm install
Start the dev server
bash
npm run start
This runs expo start.

Run on iPhone (Expo Go)
Install “Expo Go” from the App Store.

Ensure your iPhone and your computer are on the same Wi‑Fi network (or use tunnel mode from the Expo dev server if needed).

Run npm run start, then scan the QR code with the iPhone Camera app and open it in Expo Go.

Run on simulators / dev builds
bash
npm run ios
npm run android
These map to expo run:ios and expo run:android.

Run on web
bash
npm run web
This runs expo start --web.

Project structure (high level)
app/: Expo Router routes (tabs, workout flow, template editing, exercise search).

src/components/: App-specific UI components like RestTimer, WeeklyStatsChart, and ExerciseInfoModal.

src/context/: Global state container (e.g., WorkoutContext for templates and completed workouts).

src/services/: Data/services layer (e.g., ExerciseService, StorageService).

src/viewmodels/: Hook-based view models (e.g., useEditTemplateViewModel, useExerciseSearchViewModel).

assets/: App icons and images.

Key modules (what they do)
WorkoutContext
src/context/WorkoutContext.tsx exposes template CRUD (add/update/delete/copy), template lookup, refresh, and a finishWorkout entry point for completed sessions.

RestTimer
src/components/RestTimer.tsx is a reusable rest timer component implemented with internal state (seconds, isActive) and a setInterval loop while active.

WeeklyStatsChart
src/components/WeeklyStatsChart.tsx renders weekly stats charts for the analytics screen using the chart libraries in the dependencies.

Available scripts
npm run start: Start Expo dev server.

npm run ios: Run iOS dev build (requires native tooling).

npm run android: Run Android dev build (requires native tooling).

npm run web: Run the web version.

npm run lint: Lint the project (expo lint).

npm run reset-project: Runs ./scripts/reset-project.js to reset scaffolding.
```
Configuration
- Expo config lives in app.json.
- TypeScript config is in tsconfig.json.


Troubleshooting
- QR code won’t load on device: confirm phone + computer are on the same network; if you’re on campus/company Wi‑Fi, try Expo’s tunnel option from the dev server UI.

# Creators
Housien Alsabag, Jonathan Debessai, Nuradil Mustarhanov
