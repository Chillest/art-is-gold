// The ritinys record: one number, the longest total anyone has rolled. No names, no visitor data.
// GET  /ritinys          -> { best }
// POST /ritinys {total, rolls, seconds} -> { best }   (only from artisgold.lt, rate-limited, checked)
// The score comes from the visitor's browser, so it can be bent; the checks only keep out nonsense.
const ORIGINS = ['https://artisgold.lt', 'https://www.artisgold.lt'];
const MAX_SPEED = 10;   // m/s: the disc never leaves the hand faster than 9.6, and pushes stop at 8.5

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = ORIGINS.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': allowed ? origin : ORIGINS[0],
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
      'Cache-Control': 'no-store',
    };
    const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (new URL(req.url).pathname !== '/ritinys') return json({ error: 'not found' }, 404);
    if (req.method === 'OPTIONS') return new Response(null, { status: allowed ? 204 : 403, headers: cors });

    const best = async () => (await env.DB.prepare('SELECT best FROM record WHERE id = 1').first('best')) ?? 0;
    if (req.method === 'GET') return json({ best: await best() });
    if (req.method !== 'POST') return json({ error: 'method' }, 405);
    if (!allowed) return json({ error: 'origin' }, 403);

    // A few scores a minute per connection; the limiter keeps nothing once the minute is over.
    const { success } = await env.LIMIT.limit({ key: req.headers.get('CF-Connecting-IP') || 'none' });
    if (!success) return json({ error: 'slow down' }, 429);

    let b; try { b = await req.json(); } catch { return json({ error: 'bad' }, 400); }
    const total = Number(b && b.total), rolls = Number(b && b.rolls), seconds = Number(b && b.seconds);
    const plausible =
      Number.isFinite(total) && total > 0 && total <= 20000 &&
      Number.isInteger(rolls) && rolls >= 1 && rolls <= 400 &&
      Number.isFinite(seconds) && seconds > 0 && seconds <= 6 * 3600 &&
      total <= seconds * MAX_SPEED && total / rolls <= 2500;
    if (!plausible) return json({ error: 'implausible' }, 422);

    // One statement: it only ever raises the number, so two runs finishing at once cannot lower it.
    await env.DB.prepare('UPDATE record SET best = ?1, day = ?2 WHERE id = 1 AND best < ?1')
      .bind(Math.round(total * 10) / 10, new Date().toISOString().slice(0, 10)).run();
    return json({ best: await best() });
  },
};
