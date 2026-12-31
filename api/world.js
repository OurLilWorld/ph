
import { neon } from '@neondatabase/serverless';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { randomBytes } from 'node:crypto';

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed.' });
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
    return res.status(401).json({ error: 'Unauthorized.' });
  }

  let userId;

  try {
    const issuer = new URL(authBaseUrl).origin;
    const jwks = createRemoteJWKSet(
      new URL(`${authBaseUrl}/.well-known/jwks.json`)
    );

    const { payload } = await jwtVerify(
      authorization.slice(7),
      jwks,
      {
        algorithms: ['EdDSA'],
        issuer,
        audience: issuer,
      }
    );

    userId = payload.sub;

    if (typeof userId !== 'string') {
      throw new Error('Invalid user.');
    }
  } catch {
    return res.status(401).json({
      error: 'Invalid or expired session.',
    });
  }

  try {
    const sql = neon(databaseUrl);

    // Check the authenticated user's world membership.
    if (req.method === 'GET') {
      const rows = await sql`
        SELECT
          w.id AS world_id,
          w.name AS world_name,
          w.invite_code,
          wm.role,
          (
            SELECT COUNT(*)
            FROM public.world_members members
            WHERE members.world_id = w.id
          ) AS caretaker_count
        FROM public.world_members wm
        JOIN public.worlds w ON w.id = wm.world_id
        WHERE wm.user_id = ${userId}
        LIMIT 1
      `;

      return res.status(200).json({
        world: rows[0] || null,
      });
    }

    const { action } = req.body || {};

    // Create a world and register its creator.
    if (action === 'create') {
      const name = String(req.body?.name || '').trim();

      if (!name || name.length > 40) {
        return res.status(400).json({
          error: 'World name must be between 1 and 40 characters.',
        });
      }

      const inviteCode =
        'OLW-' + randomBytes(4).toString('hex').toUpperCase();

      const rows = await sql`
        WITH new_world AS (
          INSERT INTO public.worlds (
            name,
            invite_code,
            creator_id
          )
          VALUES (${name}, ${inviteCode}, ${userId})
          RETURNING id, name, invite_code
        ),
        new_member AS (
          INSERT INTO public.world_members (
            world_id,
            user_id,
            role
          )
          SELECT id, ${userId}, 'creator'
          FROM new_world
          RETURNING world_id
        )
        SELECT
          new_world.id AS world_id,
          new_world.name AS world_name,
          new_world.invite_code
        FROM new_world
        JOIN new_member
          ON new_member.world_id = new_world.id
      `;

      return res.status(201).json({
        success: true,
        world: rows[0],
      });
    }

    // Join an existing world.
    if (action === 'join') {
      const inviteCode = String(
        req.body?.inviteCode || ''
      ).trim().toUpperCase();

      if (!/^OLW-[A-F0-9]{8}$/.test(inviteCode)) {
        return res.status(400).json({
          error: 'Invalid invitation code format.',
        });
      }

      const existing = await sql`
        SELECT id
        FROM public.world_members
        WHERE user_id = ${userId}
        LIMIT 1
      `;

      if (existing.length) {
        return res.status(409).json({
          error: 'You already belong to a world.',
        });
      }

      const world = await sql`
        SELECT id, name, creator_id
        FROM public.worlds
        WHERE invite_code = ${inviteCode}
        LIMIT 1
      `;

      if (!world.length) {
        return res.status(404).json({
          error: 'Invitation code not found.',
        });
      }

      if (world[0].creator_id === userId) {
        return res.status(400).json({
          error: 'You cannot join your own world.',
        });
      }

      const joined = await sql`
        INSERT INTO public.world_members (
          world_id,
          user_id,
          role
        )
        SELECT
          ${world[0].id},
          ${userId},
          'caretaker'
        WHERE (
          SELECT COUNT(*)
          FROM public.world_members
          WHERE world_id = ${world[0].id}
        ) < 2
        RETURNING world_id
      `;

      if (!joined.length) {
        return res.status(409).json({
          error: 'This world already has two caretakers.',
        });
      }

      return res.status(200).json({
        success: true,
        world: {
          world_id: world[0].id,
          world_name: world[0].name,
          role: 'caretaker',
        },
      });
    }

    return res.status(400).json({
      error: 'Unknown world action.',
    });
  } catch (error) {
    console.error('World API error:', error);

    if (error.code === '23505') {
      return res.status(409).json({
        error: 'You already belong to a world.',
      });
    }

    return res.status(500).json({
      error: 'Could not process the world request.',
    });
  }
}
