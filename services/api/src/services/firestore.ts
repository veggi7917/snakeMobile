import admin from 'firebase-admin';
import { env } from '../config/env.js';

if (!admin.apps.length) {
  admin.initializeApp({ projectId: env.GCP_PROJECT_ID });
}

export const db = admin.firestore();
