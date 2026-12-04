const express = require('express');
const { checkHealth, getPool } = require('../db');

const router = express.Router();

const VALID_TARGET_TYPES = new Set(['general', 'day', 'leg', 'stop']);
const VALID_STATUSES = new Set(['open', 'resolved']);

/**
 * Strips control characters and HTML tags so only safe plain text is stored.
 */
function sanitizePlainText(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, '')
    .trim();
}

function parsePositiveInt(raw) {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

function requirePool(res) {
  const pool = getPool();
  if (!pool) {
    res.status(503).json({
      error: 'La base de datos no está configurada o disponible en este momento.'
    });
    return null;
  }
  return pool;
}

// GET /api/health
router.get('/health', async (_req, res) => {
  try {
    const result = await checkHealth();
    if (!result.ok) {
      return res.status(503).json({ ok: false, error: 'Base de datos no disponible' });
    }
    return res.json({ ok: true });
  } catch (err) {
    console.error('[API] Healthcheck error:', err.message);
    return res.status(503).json({ ok: false, error: 'Base de datos no disponible' });
  }
});

// GET /api/sync
router.get('/sync', async (_req, res) => {
  let dbOk = false;
  try {
    const result = await checkHealth();
    dbOk = Boolean(result && result.ok);
  } catch (err) {
    console.warn('[API] Sync DB check warning:', err && err.message ? err.message : err);
  }

  return res.json({
    ok: true,
    status: 'awake',
    db: dbOk,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime())
  });
});

// GET /api/comments
router.get('/comments', async (req, res, next) => {
  const pool = requirePool(res);
  if (!pool) return;

  try {
    const { target_type, target_id, status } = req.query;
    const conditions = [];
    const params = [];

    if (target_type !== undefined && target_type !== '') {
      if (!VALID_TARGET_TYPES.has(String(target_type))) {
        return res.status(400).json({ error: 'target_type inválido' });
      }
      params.push(String(target_type));
      conditions.push(`target_type = $${params.length}`);
    }

    if (target_id !== undefined && target_id !== '') {
      params.push(String(target_id).slice(0, 50));
      conditions.push(`target_id = $${params.length}`);
    }

    if (status !== undefined && status !== '') {
      if (!VALID_STATUSES.has(String(status))) {
        return res.status(400).json({ error: 'status inválido' });
      }
      params.push(String(status));
      conditions.push(`status = $${params.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `
      SELECT id, author_name, target_type, target_id, target_label, body, status, created_at
      FROM comments
      ${whereClause}
      ORDER BY created_at DESC, id DESC
      LIMIT 500
    `;

    const { rows } = await pool.query(sql, params);
    return res.json({ comments: rows });
  } catch (err) {
    return next(err);
  }
});

// POST /api/comments
router.post('/comments', async (req, res, next) => {
  const pool = requirePool(res);
  if (!pool) return;

  try {
    const authorName = sanitizePlainText(req.body?.author_name);
    const targetType = typeof req.body?.target_type === 'string' ? req.body.target_type.trim() : '';
    const rawTargetId = req.body?.target_id;
    const rawTargetLabel = req.body?.target_label;
    const body = sanitizePlainText(req.body?.body);

    if (!authorName || authorName.length > 80) {
      return res.status(400).json({
        error: 'El nombre del autor es obligatorio y debe tener máximo 80 caracteres.'
      });
    }

    if (!VALID_TARGET_TYPES.has(targetType)) {
      return res.status(400).json({
        error: 'target_type debe ser general, day, leg o stop.'
      });
    }

    if (!body || body.length > 2000) {
      return res.status(400).json({
        error: 'El comentario es obligatorio y debe tener máximo 2000 caracteres.'
      });
    }

    let targetId = null;
    if (targetType !== 'general' && rawTargetId !== undefined && rawTargetId !== null) {
      const cleanedId = sanitizePlainText(String(rawTargetId));
      if (cleanedId.length > 50) {
        return res.status(400).json({ error: 'target_id excede 50 caracteres.' });
      }
      targetId = cleanedId || null;
    }

    let targetLabel = null;
    if (targetType === 'general') {
      targetLabel = 'Comentario General';
    } else if (rawTargetLabel !== undefined && rawTargetLabel !== null) {
      const cleanedLabel = sanitizePlainText(String(rawTargetLabel));
      if (cleanedLabel.length > 120) {
        return res.status(400).json({ error: 'target_label excede 120 caracteres.' });
      }
      targetLabel = cleanedLabel || null;
    }

    const { rows } = await pool.query(
      `INSERT INTO comments (author_name, target_type, target_id, target_label, body, status)
       VALUES ($1, $2, $3, $4, $5, 'open')
       RETURNING id, author_name, target_type, target_id, target_label, body, status, created_at`,
      [authorName, targetType, targetId, targetLabel, body]
    );

    return res.status(201).json({ comment: rows[0] });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/comments/:id
router.patch('/comments/:id', async (req, res, next) => {
  const pool = requirePool(res);
  if (!pool) return;

  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID de comentario inválido.' });
    }

    const status = typeof req.body?.status === 'string' ? req.body.status.trim() : '';
    if (!VALID_STATUSES.has(status)) {
      return res.status(400).json({ error: 'status debe ser open o resolved.' });
    }

    const { rows } = await pool.query(
      `UPDATE comments
       SET status = $1
       WHERE id = $2
       RETURNING id, author_name, target_type, target_id, target_label, body, status, created_at`,
      [status, id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Comentario no encontrado.' });
    }

    return res.json({ comment: rows[0] });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/comments/:id
router.delete('/comments/:id', async (req, res, next) => {
  const pool = requirePool(res);
  if (!pool) return;

  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID de comentario inválido.' });
    }

    const { rows } = await pool.query(
      'DELETE FROM comments WHERE id = $1 RETURNING id',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Comentario no encontrado.' });
    }

    return res.json({ deleted: true, id: rows[0].id });
  } catch (err) {
    return next(err);
  }
});

// GET /api/updates
router.get('/updates', async (_req, res, next) => {
  const pool = requirePool(res);
  if (!pool) return;

  try {
    const { rows } = await pool.query(
      `SELECT id, author_name, summary, created_at
       FROM plan_updates
       ORDER BY created_at DESC, id DESC
       LIMIT 15`
    );
    return res.json({ updates: rows });
  } catch (err) {
    return next(err);
  }
});

// POST /api/updates
router.post('/updates', async (req, res, next) => {
  const pool = requirePool(res);
  if (!pool) return;

  try {
    const authorName = sanitizePlainText(req.body?.author_name);
    const summary = sanitizePlainText(req.body?.summary);

    if (!authorName || authorName.length > 80) {
      return res.status(400).json({
        error: 'El autor es obligatorio y debe tener máximo 80 caracteres.'
      });
    }
    if (!summary || summary.length > 240) {
      return res.status(400).json({
        error: 'El resumen de actualización es obligatorio y debe tener máximo 240 caracteres.'
      });
    }

    const { rows } = await pool.query(
      `INSERT INTO plan_updates (author_name, summary)
       VALUES ($1, $2)
       RETURNING id, author_name, summary, created_at`,
      [authorName, summary]
    );

    return res.status(201).json({ update: rows[0] });
  } catch (err) {
    return next(err);
  }
});

// GET /api/trip
router.get('/trip', async (_req, res, next) => {
  const pool = requirePool(res);
  if (!pool) return;

  try {
    const { rows } = await pool.query(
      `SELECT payload, updated_by, updated_at
       FROM trip_state
       WHERE trip_key = 'default'`
    );
    if (rows.length === 0) {
      return res.json({ exists: false, trip: null });
    }
    return res.json({
      exists: true,
      trip: rows[0].payload,
      updated_by: rows[0].updated_by,
      updated_at: rows[0].updated_at
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/trip
router.put('/trip', async (req, res, next) => {
  const pool = requirePool(res);
  if (!pool) return;

  try {
    const trip = req.body?.trip;
    if (!trip || typeof trip !== 'object') {
      return res.status(400).json({ error: 'Payload de viaje inválido.' });
    }

    const { stops, legs, days } = trip;
    if (!Array.isArray(stops) || !Array.isArray(legs) || !Array.isArray(days)) {
      return res.status(400).json({ error: 'El viaje debe incluir arreglos stops, legs y days.' });
    }

    if (stops.length === 0 || stops.length > 40 || legs.length > 60 || days.length > 60) {
      return res.status(400).json({ error: 'Cantidad de destinos, tramos o días fuera de rango.' });
    }

    const updatedBy = sanitizePlainText(req.body?.updated_by) || 'Viajero';
    const changeSummary = sanitizePlainText(req.body?.change_summary);

    const { rows } = await pool.query(
      `INSERT INTO trip_state (trip_key, payload, updated_by, updated_at)
       VALUES ('default', $1::jsonb, $2, NOW())
       ON CONFLICT (trip_key)
       DO UPDATE SET payload = EXCLUDED.payload, updated_by = EXCLUDED.updated_by, updated_at = NOW()
       RETURNING payload, updated_by, updated_at`,
      [JSON.stringify(trip), updatedBy.slice(0, 80)]
    );

    if (changeSummary) {
      await pool.query(
        `INSERT INTO plan_updates (author_name, summary)
         VALUES ($1, $2)`,
        [updatedBy.slice(0, 80), changeSummary.slice(0, 240)]
      );
    }

    return res.json({
      ok: true,
      trip: rows[0].payload,
      updated_by: rows[0].updated_by,
      updated_at: rows[0].updated_at
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/trip
router.delete('/trip', async (_req, res, next) => {
  const pool = requirePool(res);
  if (!pool) return;

  try {
    await pool.query("DELETE FROM trip_state WHERE trip_key = 'default'");
    return res.json({ ok: true, reset: true });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
