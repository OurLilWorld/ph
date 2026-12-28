import { createAuthClient } from '@neon/neon-js';

const authUrl = import.meta.env.VITE_NEON_AUTH_URL;

if (!authUrl) {
  throw new Error('Missing VITE_NEON_AUTH_URL environment variable.');
}

export const auth = createAuthClient(authUrl);
