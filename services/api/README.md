# Snake API (Cloud Run)

## Environment variables

- `PORT` (default `8080`)
- `GCP_PROJECT_ID` (required)
- `ALLOWED_ORIGINS` (comma-separated)
- `LEADERBOARD_COLLECTION` (default `leaderboard`)

## Local run

```bash
cp .env.example .env
npm install
npm run dev
```

## Firestore setup

1. Enable Firestore in Native mode.
2. Create collection: `leaderboard`.
3. Create composite index:
   - Fields: `score` descending, `createdAt` ascending

## Deploy

Option A (direct source deploy):

```bash
npm run deploy:gcp
```

Option B (Cloud Build):

```bash
gcloud builds submit --config cloudbuild.yaml
```
