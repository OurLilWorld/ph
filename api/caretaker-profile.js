
import { neon } from '@neondatabase/serverless';
import { createRemoteJWKSet, jwtVerify } from 'jose';

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({
      error: 'Method not allowed',
    });
  }

  const authBaseUrl = process.env.NEON_AUTH_BASE_URL;
  const databaseUrl = process.env.DATABASE_URL;

  if (!authBaseUrl || !databaseUrl) {
    return res.status(500).json({
      error: 'Server configuration is incomplete.',
    });
  }

  const authorization = req.headers.authorization || '';

  if (!authorization.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Unauthorized',
    });
  }

  let payload;

  try {
    const issuer = new URL(authBaseUrl).origin;
    const jwks = createRemoteJWKSet(
      new URL(`${authBaseUrl}/.well-known/jwks.json`)
    );

    ({ payload } = await jwtVerify(
      authorization.slice(7),
      jwks,
      {
        algorithms: ['EdDSA'],
        issuer,
        audience: issuer,
      }
    ));
  } catch (error) {
    console.error('Token verification failed:', error);

    return res.status(401).json({
      error: 'Invalid or expired session.',
    });
  }

  const userId = payload.sub;

  if (typeof userId !== 'string') {
    return res.status(401).json({
      error: 'Unauthorized',
    });
  }

  try {
    const sql = neon(databaseUrl);

    // Retrieve the authenticated caretaker's profile.
    if (req.method === 'GET') {
      const rows = await sql`
        SELECT avatar_id
        FROM public.caretaker_profiles
        WHERE user_id = ${userId}
        LIMIT 1
      `;

      return res.status(200).json({
        profile: rows[0] || null,
      });
    }

    // Save or update the caretaker's avatar.
    const avatarId = req.body?.avatarId;

    if (
      typeof avatarId !== 'string' ||
      !/^avatar-(0[1-9]|10)$/.test(avatarId)
    ) {
      return res.status(400).json({
        error: 'Invalid avatar selection.',
      });
    }

    await sql`
      INSERT INTO public.caretaker_profiles (
        user_id,
        avatar_id
      )
      VALUES (${userId}, ${avatarId})
      ON CONFLICT (user_id)
      DO UPDATE SET
        avatar_id = EXCLUDED.avatar_id,
        updated_at = NOW()
    `;

    return res.status(200).json({
      success: true,
    });
  } catch (error) {
    console.error('Caretaker profile request failed:', error);

    return res.status(500).json({
      error: 'Could not process caretaker profile.',
    });
  }
}
