# Snake Mobile App

## Environment variables

Create `.env` in this folder:

```bash
EXPO_PUBLIC_API_BASE_URL=https://YOUR_CLOUD_RUN_URL
```

## Run

```bash
npm install
npm run dev
```

## Build release binaries

Recommended with EAS:

```bash
npx eas build -p ios --profile production
npx eas build -p android --profile production
```
