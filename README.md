# Snake Platform (React Native + Google Cloud)

Production-ready starter for a cross-platform Snake game with:

- React Native (Expo) app for iOS + Android
- Google Cloud Run API for leaderboard
- Firestore persistence
- TypeScript, linting, tests, and CI

## Monorepo structure

- `apps/mobile`: mobile game client
- `services/api`: leaderboard API deployed to Cloud Run

## Prerequisites

- Node.js 20+
- npm 10+
- Expo CLI (`npm i -g expo` optional)
- Google Cloud SDK
- A Firebase/Firestore project in GCP

## 1) Install dependencies

```bash
npm install
```

## 2) Run mobile app

```bash
npm run dev -w apps/mobile
```

## 3) Run API locally

```bash
npm run dev -w services/api
```

## 4) Deploy API to Cloud Run

```bash
cd services/api
npm run deploy:gcp
```

## 5) Configure app env

Create `apps/mobile/.env`:

```bash
EXPO_PUBLIC_API_BASE_URL=https://YOUR_CLOUD_RUN_URL
```

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs lint, typecheck, and tests for both workspaces.

## Security and production notes

- API validates payloads with `zod`
- CORS configured by allowlist via env
- Helmet and request rate limiting enabled
- Firestore writes are server-side only
- Mobile app sanitizes outgoing score payloads and handles failures gracefully
