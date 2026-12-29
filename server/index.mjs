import express from 'express';
import compression from 'compression';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'data');

fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'showings.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS showings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    residence TEXT NOT NULL,
    viewing_format TEXT NOT NULL,
    preferred_date TEXT NOT NULL,
    preferred_time TEXT NOT NULL,
    represented TEXT DEFAULT 'no',
    notes TEXT,
    email_status TEXT DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

function getResendApiKey() {
  if (process.env.RESEND_API_KEY) return process.env.RESEND_API_KEY.trim();
  const localSecret = '/workspace/.secrets/resend-api-key.txt';
  if (fs.existsSync(localSecret)) {
    try {
      return fs.readFileSync(localSecret, 'utf8').trim();
    } catch {
      return '';
    }
  }
  return '';
}

async function sendConfirmationEmail(booking) {
  const apiKey = getResendApiKey();
  if (!apiKey) return { sent: false, status: 'skipped_no_key' };

  const from = process.env.RESEND_FROM || 'ClutchScale AI <noreply@clutchscale.com>';
  const html = `
    <div style="background:#0C0D0F;color:#F5F2EC;font-family:Georgia,serif;padding:40px 28px;max-width:600px;margin:0 auto;border:1px solid #2A2722;">
      <p style="font-family:sans-serif;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#B8965A;margin:0 0 12px;">
        HALDEN &amp; VALE RESIDENCES &middot; COAL HARBOUR, VANCOUVER
      </p>
      <h1 style="font-weight:400;font-size:28px;margin:0 0 18px;color:#FAF8F4;">Private Showing Confirmed</h1>
      <p style="font-family:sans-serif;font-size:14px;line-height:1.7;color:#D4CFC5;margin:0 0 24px;">
        Dear ${booking.full_name.replace(/[<>&"]/g, '')},<br/>
        Our private client desk has reserved your appointment at the Halden &amp; Vale Presentation Gallery, 1188 West Waterfront Promenade.
      </p>
      <div style="background:#14161A;border:1px solid #2A2722;padding:20px;margin-bottom:24px;font-family:sans-serif;font-size:13px;line-height:1.8;color:#E6E1D6;">
        <div><span style="color:#B8965A;">Reference:</span> ${booking.reference}</div>
        <div><span style="color:#B8965A;">Residence:</span> ${booking.residence}</div>
        <div><span style="color:#B8965A;">Format:</span> ${booking.viewing_format}</div>
        <div><span style="color:#B8965A;">Schedule:</span> ${booking.preferred_date} at ${booking.preferred_time} (PST)</div>
      </div>
      <p style="font-family:sans-serif;font-size:12px;color:#8D887E;margin:0;">
        Portfolio demonstration powered by ClutchScale AI. Valet arrival available on West Waterfront Promenade.
      </p>
    </div>
  `;

  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [booking.email],
        subject: `Private Showing Confirmed — ${booking.residence} (${booking.reference})`,
        html,
      }),
    });
    if (resp.ok) {
      const data = await resp.json();
      return { sent: true, status: 'sent', emailId: data.id || null };
    }
    const errText = await resp.text();
    return { sent: false, status: `provider_error_${resp.status}`, detail: errText.slice(0, 180) };
  } catch (err) {
    return { sent: false, status: 'network_error', detail: String(err).slice(0, 160) };
  }
}

const app = express();
app.disable('x-powered-by');
app.use(compression());
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  const row = db.prepare('SELECT COUNT(*) as count FROM showings').get();
  res.json({
    ok: true,
    service: 'halden-vale-residences',
    database: 'sqlite',
    showingsCount: row?.count ?? 0,
    emailConfigured: Boolean(getResendApiKey()),
  });
});

app.get('/api/showings', (_req, res) => {
  const countRow = db.prepare('SELECT COUNT(*) as count FROM showings').get();
  const recent = db
    .prepare(
      'SELECT reference, residence, viewing_format, preferred_date, preferred_time, email_status, created_at FROM showings ORDER BY id DESC LIMIT 10'
    )
    .all();
  res.json({
    count: countRow?.count ?? 0,
    recent,
  });
});

app.post('/api/showings', async (req, res) => {
  const {
    fullName,
    email,
    phone = '',
    residence,
    viewingFormat,
    preferredDate,
    preferredTime,
    represented = 'no',
    notes = '',
  } = req.body || {};

  if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
    return res.status(400).json({ error: 'Please provide your full name.' });
  }
  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  if (!residence || !preferredDate || !preferredTime) {
    return res.status(400).json({ error: 'Please select a residence, date, and time.' });
  }

  const refCode = `HV-2026-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const record = {
    reference: refCode,
    full_name: fullName.trim().slice(0, 120),
    email: email.trim().slice(0, 160),
    phone: String(phone).trim().slice(0, 40),
    residence: String(residence).trim().slice(0, 120),
    viewing_format: String(viewingFormat || 'Private Presentation Gallery').trim().slice(0, 80),
    preferred_date: String(preferredDate).trim().slice(0, 32),
    preferred_time: String(preferredTime).trim().slice(0, 32),
    represented: String(represented).trim().slice(0, 20),
    notes: String(notes).trim().slice(0, 800),
  };

  const insert = db.prepare(`
    INSERT INTO showings (reference, full_name, email, phone, residence, viewing_format, preferred_date, preferred_time, represented, notes, email_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insert.run(
    record.reference,
    record.full_name,
    record.email,
    record.phone,
    record.residence,
    record.viewing_format,
    record.preferred_date,
    record.preferred_time,
    record.represented,
    record.notes,
    'queued'
  );

  const mailResult = await sendConfirmationEmail(record);
  db.prepare('UPDATE showings SET email_status = ? WHERE reference = ?').run(mailResult.status, record.reference);

  res.status(201).json({
    ok: true,
    reference: record.reference,
    residence: record.residence,
    viewingFormat: record.viewing_format,
    preferredDate: record.preferred_date,
    preferredTime: record.preferred_time,
    emailSent: mailResult.sent,
    emailStatus: mailResult.status,
  });
});

// Static assets with strong caching
app.use(
  '/assets',
  express.static(path.join(DIST, 'assets'), { maxAge: '1y', immutable: true })
);
app.use(
  '/media',
  express.static(path.join(DIST, 'media'), { maxAge: '30d', immutable: true })
);
app.use(express.static(DIST, { maxAge: '1h' }));

app.get('*', (_req, res) => {
  res.sendFile(path.join(DIST, 'index.html'));
});

const PORT = Number(process.env.PORT || 3001);
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Halden & Vale Residences server listening on http://0.0.0.0:${PORT}`);
});
