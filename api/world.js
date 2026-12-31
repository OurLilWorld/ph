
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

    if (req.method === 'GET') {
      const rows = await sql`
        SELECT
          w.id AS world_id,
          w.name AS world_name,
          w.invite_code,
          w.species_name,
          w.egg_name,
          w.selection_completed_by,
          w.selection_completed_at,
          wm.role,
                    (
            SELECT COUNT(*)
            FROM public.world_members members
            WHERE members.world_id = w.id
          ) AS caretaker_count,
          (
            SELECT COUNT(*)
            FROM public.world_deletion_approvals approvals
            WHERE approvals.world_id = w.id
          ) AS deletion_approvals,
          EXISTS (
            SELECT 1
            FROM public.world_deletion_approvals approvals
            WHERE approvals.world_id = w.id
              AND approvals.user_id = ${userId}
          ) AS deletion_requested_by_me
        FROM public.world_members wm
        JOIN public.worlds w ON w.id = wm.world_id
        WHERE wm.user_id = ${userId}
        LIMIT 1
      `;

      if (!rows.length) {
        return res.status(200).json({ world: null });
      }

      const world = rows[0];

      const caretakers = await sql`
        SELECT
          cp.public_uid AS uid,
          u.name AS display_name,
          cp.avatar_id,
          wm.role
        FROM public.world_members wm
        JOIN neon_auth."user" u
          ON u.id = wm.user_id
        LEFT JOIN public.caretaker_profiles cp
          ON cp.user_id = wm.user_id
        WHERE wm.world_id = ${world.world_id}
        ORDER BY wm.joined_at ASC
      `;

      return res.status(200).json({
        world: {
          ...world,
          caretakers,
        },
      });
    }

    const { action } = req.body || {};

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
          invite_code: inviteCode,
          role: 'caretaker',
          caretaker_count: 2,
        },
      });
    }

        if (action === 'request_delete') {
      const result = await sql`
        WITH current_world AS MATERIALIZED (
          SELECT w.id
          FROM public.worlds w
          JOIN public.world_members wm
            ON wm.world_id = w.id
          WHERE wm.user_id = ${userId}
          FOR UPDATE OF w
        ),
        existing_approvals AS (
          SELECT COUNT(*) AS total
          FROM public.world_deletion_approvals
          WHERE world_id = (
            SELECT id FROM current_world
          )
        ),
        new_approval AS (
          INSERT INTO public.world_deletion_approvals (
            world_id,
            user_id
          )
          SELECT id, ${userId}
          FROM current_world
          ON CONFLICT (world_id, user_id) DO NOTHING
          RETURNING world_id
        ),
        approval_total AS (
          SELECT
            (
              SELECT total FROM existing_approvals
            ) +
            (
              SELECT COUNT(*) FROM new_approval
            ) AS total
        ),
        deleted_world AS (
          DELETE FROM public.worlds
          WHERE id = (SELECT id FROM current_world)
            AND (SELECT total FROM approval_total) >= 2
          RETURNING id
        )
        SELECT
          (SELECT total FROM approval_total) AS approvals,
          EXISTS (SELECT 1 FROM deleted_world) AS deleted,
          EXISTS (SELECT 1 FROM current_world) AS world_found
      `;

      if (!result.length || !result[0].world_found) {
        return res.status(404).json({
          error: 'World not found.',
        });
      }

      return res.status(200).json({
        success: true,
        approvals: Number(result[0].approvals),
        deleted: result[0].deleted,
      });
        }
    
    if (action === 'save_selection') {
      const species = String(
        req.body?.species || ''
      ).trim();

      const egg = String(
        req.body?.egg || ''
      ).trim();

      const allowedSpecies = [
        'Bunbuns',
        'Meowlets',
        'Draclings',
        'Bearbles',
        'Foxies',
        'Fluffkins',
        'Waddles',
        'Fawnies',
        'Humans',
      ];

      const allowedEggs = [
        'Sweetheart',
        'Dreamy',
        'Royal Blossom',
      ];

      if (
        !allowedSpecies.includes(species) ||
        !allowedEggs.includes(egg)
      ) {
        return res.status(400).json({
          error: 'Invalid species or egg selection.',
        });
      }

      const membership = await sql`
        SELECT world_id
        FROM public.world_members
        WHERE user_id = ${userId}
        LIMIT 1
      `;

      if (!membership.length) {
        return res.status(403).json({
          error: 'You do not belong to a world.',
        });
      }

      const saved = await sql`
        UPDATE public.worlds
        SET
          species_name = ${species},
          egg_name = ${egg},
          selection_completed_by = ${userId},
          selection_completed_at = NOW()
        WHERE id = ${membership[0].world_id}
          AND selection_completed_at IS NULL
        RETURNING
          species_name,
          egg_name,
          selection_completed_by,
          selection_completed_at
      `;

      if (!saved.length) {
        return res.status(409).json({
          error: 'The species and egg have already been selected.',
        });
      }

      return res.status(200).json({
        success: true,
        selection: saved[0],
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
