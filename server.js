const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 3000);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const ROOT = __dirname;
const DATA_FILE = process.env.DATA_FILE || path.join(ROOT, 'bookings.json');
const SITE_FILE = path.join(ROOT, 'guruart studio.html');

if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
  console.error('Set ADMIN_PASSWORD to a private password of at least 12 characters.');
  process.exit(1);
}
function readBookings() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
  catch { return []; }
}
function writeBookings(bookings) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  const tmp = DATA_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(bookings, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, DATA_FILE);
}
function send(res, status, body, contentType = 'application/json; charset=utf-8', extra = {}) {
  res.writeHead(status, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    ...extra
  });
  res.end(body);
}
function isAdmin(req) { return req.headers['x-admin-key'] === ADMIN_PASSWORD; }
function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => {
      data += chunk;
      if (data.length > 100_000) { reject(new Error('Request too large')); req.destroy(); }
    });
    req.on('end', () => {
      try { resolve(JSON.parse(data || '{}')); }
      catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}
function cleanBooking(item) {
  const fields = ['name','phone','alternatePhone','startDate','endDate','address','details'];
  const out = {};
  for (const key of fields) out[key] = String(item[key] || '').trim().slice(0, 2000);
  for (const key of ['vidhi','weddingSide','rasgarba','services','camera']) {
    out[key] = Array.isArray(item[key]) ? item[key].slice(0, 30).map(v => String(v).slice(0, 100)) : [];
  }
  return out;
}
function clientBookingPage(booking) {
  const details = booking.details ? `<p><b>Event details:</b> ${escapeHtml(booking.details)}</p>` : '';
  const address = booking.address ? `<p><b>Event address:</b> ${escapeHtml(booking.address)}</p>` : '';
  const date = booking.startDate && booking.endDate ? `${escapeHtml(booking.startDate)} to ${escapeHtml(booking.endDate)}` : escapeHtml(booking.startDate || 'Not added');
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Booking Details | GuruArt Studio</title><style>body{margin:0;background:#f7f4ed;color:#201d16;font:16px Arial,sans-serif;padding:24px}.card{max-width:640px;margin:7vh auto;background:#fff;padding:32px;border-radius:18px;box-shadow:0 14px 42px #0002;border-top:5px solid #d4af37}h1{margin:0 0 8px;font-size:27px}h2{font-size:20px;color:#9b7514;margin:26px 0 14px}p{line-height:1.6;border-bottom:1px solid #eee;padding-bottom:10px}.brand{font-weight:bold;color:#9b7514}</style><main class="card"><div class="brand">GuruArt Studio Balol</div><h1>Booking Details</h1><h2>${escapeHtml(booking.name || 'Your Booking')}</h2><p><b>Event date:</b> ${date}</p>${details}${address}<p><b>Phone:</b> ${escapeHtml(booking.phone || 'Not added')}</p><p>For any changes, please contact GuruArt Studio.</p></main></html>`;
}
function serveSite(res, isAdmin) {
  const html = fs.readFileSync(SITE_FILE, 'utf8');
  // Admin register is visible only at /admin; public page hides it in the browser too.
  send(res, 200, html, 'text/html; charset=utf-8', { 'X-Robots-Tag': isAdmin ? 'noindex, nofollow' : 'index, follow' });
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (url.pathname === '/robots.txt' && req.method === 'GET') {
    return send(res, 200, 'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ' + `${url.origin}/sitemap.xml` + '\n', 'text/plain; charset=utf-8');
  }
  if (url.pathname === '/sitemap.xml' && req.method === 'GET') {
    const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url.origin}/</loc></url></urlset>`;
    return send(res, 200, xml, 'application/xml; charset=utf-8');
  }
  if (url.pathname === '/api/public-booking' && req.method === 'POST') {
    try {
      const submitted = await readBody(req);
      const booking = cleanBooking(submitted);
      if (!booking.name || !booking.phone) return send(res, 400, JSON.stringify({ error: 'Name and phone are required.' }));
      booking.id = crypto.randomUUID();
      booking.createdAt = new Date().toISOString();
      const bookings = readBookings();
      bookings.push(booking);
      writeBookings(bookings);
      return send(res, 201, JSON.stringify({ ok: true }));
    } catch { return send(res, 400, JSON.stringify({ error: 'Invalid booking request.' })); }
  }
  if (url.pathname === '/api/bookings') {
    if (!isAdmin(req)) return send(res, 401, JSON.stringify({ error: 'Admin login required' }));
    if (req.method === 'GET') return send(res, 200, JSON.stringify(readBookings()));
    if (req.method === 'PUT') {
      try {
        const submitted = await readBody(req);
        if (!Array.isArray(submitted)) return send(res, 400, JSON.stringify({ error: 'Bookings must be an array' }));
        const bookings = submitted.map(item => ({ ...cleanBooking(item), id: String(item.id || crypto.randomUUID()) }));
        writeBookings(bookings);
        return send(res, 200, JSON.stringify(bookings));
      } catch { return send(res, 400, JSON.stringify({ error: 'Invalid booking data' })); }
    }
    return send(res, 405, JSON.stringify({ error: 'Method not allowed' }));
  }
  if (req.method === 'GET' && url.pathname.startsWith('/booking/')) {
    const id = decodeURIComponent(url.pathname.slice('/booking/'.length));
    const booking = readBookings().find(item => item.id === id);
    return booking ? send(res, 200, clientBookingPage(booking), 'text/html; charset=utf-8') : send(res, 404, 'Booking not found', 'text/plain; charset=utf-8');
  }
  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) return serveSite(res, false);
  if (req.method === 'GET' && url.pathname === '/admin') return serveSite(res, true);
  send(res, 404, 'Not found', 'text/plain; charset=utf-8');
}).listen(PORT, () => console.log(`GuruArt Studio running on port ${PORT}`));
