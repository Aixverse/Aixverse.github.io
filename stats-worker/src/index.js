const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...CORS },
  });
}

function maskIp(ip) {
  if (!ip) return '';
  if (ip.includes('.')) {
    const p = ip.split('.');
    return p.length === 4 ? `${p[0]}.${p[1]}.*.*` : ip;
  }
  const p = ip.split(':');
  return p.length >= 3 ? `${p.slice(0, 3).join(':')}:*` : ip;
}

function parseRefHost(ref) {
  if (!ref) return '直接访问';
  try {
    const h = new URL(ref).hostname.replace(/^www\./, '');
    if (!h) return '直接访问';
    if (h.includes('google.')) return 'Google 搜索';
    if (h.includes('baidu.com')) return '百度搜索';
    if (h.includes('bing.com')) return 'Bing 搜索';
    if (h.includes('weixin.qq.com') || h.includes('mp.weixin.qq.com')) return '微信';
    if (h.includes('t.co') || h.includes('x.com') || h.includes('twitter.com')) return 'X / Twitter';
    if (h.includes('github.com')) return 'GitHub';
    if (h.includes('corvod.com')) return h;
    return h;
  } catch {
    return '其他来源';
  }
}

function checkAuth(req, env) {
  const expected = env.ADMIN_TOKEN || '';
  if (!expected) return false;
  const auth = req.headers.get('Authorization') || '';
  return auth === `Bearer ${expected}`;
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

    const url = new URL(req.url);
    const { pathname } = url;

    if (pathname === '/' && req.method === 'GET') {
      return json({ ok: true, service: 'corvod-stats', version: '1.0.0' });
    }

    // Public beacon/hit endpoint
    if (pathname === '/hit' && req.method === 'POST') {
      let body = {};
      try {
        const text = await req.text();
        body = JSON.parse(text || '{}');
      } catch {
        return json({ ok: false, error: 'bad json' }, 400);
      }

      const id = String(body.id || '').slice(0, 64);
      if (!id) return json({ ok: false, error: 'missing id' }, 400);

      const type = body.type === 'leave' ? 'leave' : 'enter';
      const dur = Math.max(0, Math.min(86400, Math.round(Number(body.duration_sec) || 0)));
      const scroll = Math.max(0, Math.min(100, Math.round(Number(body.scroll_depth) || 0)));

      if (type === 'leave') {
        await env.DB.prepare(
          'UPDATE visits SET duration_sec = MAX(duration_sec, ?), scroll_depth = MAX(scroll_depth, ?) WHERE id = ?'
        ).bind(dur, scroll, id).run();
        return json({ ok: true, updated: true });
      }

      const cf = req.cf || {};
      const country = String(cf.country || '');
      const region = String(cf.region || '');
      const city = String(cf.city || '');
      const isp = String(cf.asOrganization || '').slice(0, 80);
      const ipMasked = maskIp(req.headers.get('CF-Connecting-IP') || '');
      const ref = String(body.referrer || '').slice(0, 400);
      const refHost = parseRefHost(ref);

      await env.DB.prepare(
        `INSERT OR IGNORE INTO visits
         (id, ts, visitor_id, is_new, path, title, referrer, referrer_host, duration_sec, scroll_depth, device, os, browser, screen, country, region, city, isp, ip_masked)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        id,
        Date.now(),
        String(body.visitor_id || 'anon').slice(0, 64),
        body.is_new ? 1 : 0,
        String(body.path || '/').slice(0, 300),
        String(body.title || '').slice(0, 200),
        ref,
        refHost,
        dur,
        scroll,
        String(body.device || '电脑').slice(0, 20),
        String(body.os || '').slice(0, 40),
        String(body.browser || '').slice(0, 40),
        String(body.screen || '').slice(0, 30),
        country,
        region,
        city,
        isp,
        ipMasked
      ).run();

      return json({ ok: true });
    }

    // Admin endpoints
    if (pathname.startsWith('/api/')) {
      if (!checkAuth(req, env)) return json({ ok: false, error: 'Unauthorized' }, 401);

      const days = Number(url.searchParams.get('days') || 7);
      const since = days > 0 ? Date.now() - days * 86400 * 1000 : 0;
      const now = new Date();
      // UTC+8 start of today
      const utc8Now = new Date(now.getTime() + 8 * 3600 * 1000);
      const todayStart = Date.UTC(utc8Now.getUTCFullYear(), utc8Now.getUTCMonth(), utc8Now.getUTCDate()) - 8 * 3600 * 1000;

      if (pathname === '/api/overview' && req.method === 'GET') {
        const [todayRow, totalRow, rangeRow, topPages, refs, devices, locs, mapRows] = await Promise.all([
          env.DB.prepare('SELECT COUNT(*) as pv, COUNT(DISTINCT visitor_id) as uv FROM visits WHERE ts >= ?').bind(todayStart).first(),
          env.DB.prepare('SELECT COUNT(*) as pv, COUNT(DISTINCT visitor_id) as uv FROM visits').first(),
          env.DB.prepare('SELECT COUNT(*) as pv, COUNT(DISTINCT visitor_id) as uv, AVG(duration_sec) as avg_dur, AVG(scroll_depth) as avg_scroll, SUM(is_new) as new_v FROM visits WHERE ts >= ?').bind(since).first(),
          env.DB.prepare('SELECT path, MAX(title) as title, COUNT(*) as pv, COUNT(DISTINCT visitor_id) as uv, ROUND(AVG(duration_sec)) as avg_dur, ROUND(AVG(scroll_depth)) as avg_scroll FROM visits WHERE ts >= ? GROUP BY path ORDER BY pv DESC LIMIT 8').bind(since).all(),
          env.DB.prepare('SELECT referrer_host as source, COUNT(*) as cnt FROM visits WHERE ts >= ? GROUP BY referrer_host ORDER BY cnt DESC LIMIT 8').bind(since).all(),
          env.DB.prepare('SELECT device, COUNT(*) as cnt FROM visits WHERE ts >= ? GROUP BY device ORDER BY cnt DESC').bind(since).all(),
          env.DB.prepare("SELECT CASE WHEN city != '' THEN city WHEN region != '' THEN region WHEN country != '' THEN country ELSE '未知' END as loc, country, COUNT(*) as cnt FROM visits WHERE ts >= ? GROUP BY loc, country ORDER BY cnt DESC LIMIT 8").bind(since).all(),
          env.DB.prepare('SELECT country, region, COUNT(*) as pv, COUNT(DISTINCT visitor_id) as uv FROM visits WHERE ts >= ? GROUP BY country, region').bind(since).all(),
        ]);

        return json({
          ok: true,
          summary: {
            todayPv: todayRow?.pv || 0,
            todayUv: todayRow?.uv || 0,
            totalPv: totalRow?.pv || 0,
            totalUv: totalRow?.uv || 0,
            rangePv: rangeRow?.pv || 0,
            rangeUv: rangeRow?.uv || 0,
            avgDuration: Math.round(rangeRow?.avg_dur || 0),
            avgScroll: Math.round(rangeRow?.avg_scroll || 0),
            newVisitors: rangeRow?.new_v || 0,
          },
          topPages: topPages.results || [],
          referrers: refs.results || [],
          devices: devices.results || [],
          locations: locs.results || [],
          mapRegions: mapRows.results || [],
        });
      }

      if (pathname === '/api/visits' && req.method === 'GET') {
        const limit = Math.min(200, Math.max(10, Number(url.searchParams.get('limit') || 100)));
        const q = (url.searchParams.get('q') || '').trim();
        const device = (url.searchParams.get('device') || '').trim();
        const conds = ['ts >= ?'];
        const params = [since];
        if (device) {
          conds.push('device = ?');
          params.push(device);
        }
        if (q) {
          conds.push('(path LIKE ? OR title LIKE ? OR city LIKE ? OR region LIKE ? OR country LIKE ? OR referrer_host LIKE ? OR browser LIKE ? OR os LIKE ?)');
          const like = `%${q}%`;
          params.push(like, like, like, like, like, like, like, like);
        }
        params.push(limit);
        const rows = await env.DB.prepare(
          `SELECT * FROM visits WHERE ${conds.join(' AND ')} ORDER BY ts DESC LIMIT ?`
        ).bind(...params).all();
        return json({ ok: true, visits: rows.results || [] });
      }

      if (pathname.startsWith('/api/visits/') && req.method === 'DELETE') {
        const id = decodeURIComponent(pathname.slice('/api/visits/'.length));
        await env.DB.prepare('DELETE FROM visits WHERE id = ?').bind(id).run();
        return json({ ok: true });
      }

      if (pathname === '/api/visits/clear' && req.method === 'POST') {
        await env.DB.prepare('DELETE FROM visits').run();
        return json({ ok: true });
      }
    }

    return json({ ok: false, error: 'Not Found' }, 404);
  },
};
