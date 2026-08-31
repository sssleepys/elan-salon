// setup.js
const fs = require('fs');
const path = require('path');

const files = {
'package.json': `{
"name": "elan-luxury-studio",
"version": "1.0.0",
"description": "ÉLAN — Luxury Beauty Studio Digital Platform",
"main": "server/server.js",
"scripts": {
"start": "node server/server.js",
"dev": "node server/server.js"
},
"dependencies": {
"cors": "^2.8.5",
"express": "^4.19.2",
"sqlite3": "^5.1.7"
}
}`,

'server/server.js': `const express = require('express');
const path = require('path');
const cors = require('cors');

const servicesRouter = require('./routes/services');
const mastersRouter = require('./routes/masters');
const availabilityRouter = require('./routes/availability');
const appointmentsRouter = require('./routes/appointments');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, '..', 'client')));
app.use('/admin', express.static(path.join(__dirname, '..', 'admin')));

app.use('/api/services', servicesRouter);
app.use('/api/masters', mastersRouter);
app.use('/api/availability', availabilityRouter);
app.use('/api/appointments', appointmentsRouter);

app.get('/admin', (req, res) => {
res.sendFile(path.join(__dirname, '..', 'admin', 'index.html'));
});

app.get('*', (req, res) => {
res.sendFile(path.join(__dirname, '..', 'client', 'index.html'));
});

app.listen(PORT, () => {
console.log('\\n==============================================');
console.log(' ✦ ÉLAN Luxury Beauty Studio Engine Active ✦ ');
console.log(\` Client: http://localhost:\${PORT}\`);
console.log(\` Admin: http://localhost:\${PORT}/admin\`);
console.log('==============================================\\n');
});`,

'server/database.js': `const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname, 'data');
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const db = new sqlite3.Database(path.join(dbDir, 'elan.db'));

db.serialize(() => {
db.run('PRAGMA foreign_keys = ON;');

db.run(\`CREATE TABLE IF NOT EXISTS services (
id INTEGER PRIMARY KEY AUTOINCREMENT,
category TEXT NOT NULL,
name TEXT NOT NULL,
code TEXT UNIQUE NOT NULL,
description TEXT NOT NULL,
duration INTEGER NOT NULL,
price INTEGER NOT NULL,
image_url TEXT NOT NULL
)\`);

db.run(\`CREATE TABLE IF NOT EXISTS masters (
id INTEGER PRIMARY KEY AUTOINCREMENT,
name TEXT NOT NULL,
specialization TEXT NOT NULL,
experience_years INTEGER NOT NULL,
bio TEXT NOT NULL,
image_url TEXT NOT NULL
)\`);

db.run(\`CREATE TABLE IF NOT EXISTS master_services (
master_id INTEGER,
service_id INTEGER,
PRIMARY KEY (master_id, service_id),
FOREIGN KEY (master_id) REFERENCES masters(id) ON DELETE CASCADE,
FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
)\`);

db.run(\`CREATE TABLE IF NOT EXISTS appointments (
id INTEGER PRIMARY KEY AUTOINCREMENT,
booking_number TEXT UNIQUE NOT NULL,
service_id INTEGER NOT NULL,
master_id INTEGER NOT NULL,
date TEXT NOT NULL,
time TEXT NOT NULL,
client_name TEXT NOT NULL,
phone TEXT NOT NULL,
email TEXT,
comment TEXT,
status TEXT DEFAULT 'confirmed' CHECK(status IN ('pending', 'confirmed', 'completed', 'cancelled')),
created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (service_id) REFERENCES services(id),
FOREIGN KEY (master_id) REFERENCES masters(id)
)\`);

db.get("SELECT COUNT(*) as count FROM services", (err, row) => {
if (row && row.count === 0) {
console.log('Seeding luxury data...');
const insS = db.prepare("INSERT INTO services (category, name, code, description, duration, price, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)");
const services = [
['HAIR', 'Haute Couture Haircut & Styling', 'haircut', 'Персонализированная архитектура стрижки с учетом текстуры волос.', 90, 8500, 'https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=1200&auto=format&fit=crop'],
['COLOR', 'Editorial High-Contrast Balayage', 'color', 'Сложные техники осветления с плавным рассеиванием света.', 180, 24000, 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?q=80&w=1200&auto=format&fit=crop'],
['NAILS', 'Japanese Botanical Manicure', 'nails', 'Безобрезной деликатный уход на основе минеральной пасты.', 75, 5500, 'https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=1200&auto=format&fit=crop'],
['BROWS', 'Architectural Lamination & Tint', 'brows', 'Создание графичной и естественной формы бровей.', 60, 4500, 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=1200&auto=format&fit=crop'],
['MAKEUP', 'Editorial Red Carpet Glow', 'makeup', 'Невесомое тональное покрытие со скульптурой лица.', 90, 11000, 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=1200&auto=format&fit=crop'],
['SKIN', 'Cellular Oxygen & Lift Ritual', 'skin', 'Глубокая оксигенация и миофасциальный массаж лица.', 90, 16500, 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?q=80&w=1200&auto=format&fit=crop']
];
services.forEach(s => insS.run(s));
insS.finalize();

const insM = db.prepare("INSERT INTO masters (name, specialization, experience_years, bio, image_url) VALUES (?, ?, ?, ?, ?)");
const masters = [
['Ева Воронцова', 'Creative Director', 12, 'Экс-стилист парижской недели моды.', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop'],
['Марк Миронов', 'Lead Colorist', 9, 'Мастер филигранных переходов цвета и блондов.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop'],
['Алиса Ким', 'Nail Artist', 7, 'Адепт японского необрезного спа-ритуала.', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=800&auto=format&fit=crop'],
['Диана Риччи', 'Skin Ritualist', 11, 'Специалист по скульптурированию лица.', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=800&auto=format&fit=crop']
];
masters.forEach(m => insM.run(m));
insM.finalize();

const insMS = db.prepare("INSERT INTO master_services (master_id, service_id) VALUES (?, ?)");
insMS.run(1, 1); insMS.run(1, 2);
insMS.run(2, 1); insMS.run(2, 2);
insMS.run(3, 3); insMS.run(3, 4);
insMS.run(4, 4); insMS.run(4, 5); insMS.run(4, 6);
insMS.finalize();
}
});
});

module.exports = db;`,

'server/routes/services.js': `const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
db.all('SELECT * FROM services ORDER BY id ASC', [], (err, rows) => {
if (err) return res.status(500).json({ success: false, error: err.message });
res.json({ success: true, data: rows });
});
});

router.get('/:id', (req, res) => {
db.get('SELECT * FROM services WHERE id = ?', [req.params.id], (err, row) => {
if (err) return res.status(500).json({ success: false, error: err.message });
if (!row) return res.status(404).json({ success: false, error: 'Service not found' });
res.json({ success: true, data: row });
});
});

module.exports = router;`,

'server/routes/masters.js': `const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
const { serviceId } = req.query;
if (serviceId) {
const query = \`SELECT m.* FROM masters m JOIN master_services ms ON m.id = ms.master_id WHERE ms.service_id = ? ORDER BY m.id ASC\`;
db.all(query, [serviceId], (err, rows) => {
if (err) return res.status(500).json({ success: false, error: err.message });
res.json({ success: true, data: rows });
});
} else {
db.all('SELECT * FROM masters ORDER BY id ASC', [], (err, rows) => {
if (err) return res.status(500).json({ success: false, error: err.message });
res.json({ success: true, data: rows });
});
}
});

router.get('/:id', (req, res) => {
db.get('SELECT * FROM masters WHERE id = ?', [req.params.id], (err, row) => {
if (err) return res.status(500).json({ success: false, error: err.message });
if (!row) return res.status(404).json({ success: false, error: 'Master not found' });
res.json({ success: true, data: row });
});
});

module.exports = router;`,

'server/routes/availability.js': `const express = require('express');
const router = express.Router();
const db = require('../database');

const WORKING_SLOTS = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00', '20:30'];

router.get('/', (req, res) => {
const { date, masterId } = req.query;
if (!date || !masterId) return res.status(400).json({ success: false, message: 'date and masterId are required' });

db.all('SELECT time FROM appointments WHERE date = ? AND master_id = ? AND status != "cancelled"', [date, masterId], (err, bookedRows) => {
if (err) return res.status(500).json({ success: false, error: err.message });
const bookedTimes = bookedRows.map(r => r.time);
const slots = WORKING_SLOTS.map(time => ({ time, available: !bookedTimes.includes(time) }));
res.json({ success: true, date, masterId: parseInt(masterId, 10), slots });
});
});

module.exports = router;`,

'server/routes/appointments.js': `const express = require('express');
const router = express.Router();
const db = require('../database');

function generateBookingNumber() {
const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let result = 'ELN-';
for (let i = 0; i < 6; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
return result;
}

router.get('/', (req, res) => {
const { filter } = req.query;
let query = \`SELECT a.*, s.name as service_name, s.price as service_price, m.name as master_name
FROM appointments a JOIN services s ON a.service_id = s.id JOIN masters m ON a.master_id = m.id\`;
const params = [];
const today = new Date().toISOString().split('T')[0];

if (filter === 'today') {
query += ' WHERE a.date = ?'; params.push(today);
} else if (filter === 'tomorrow') {
const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
query += ' WHERE a.date = ?'; params.push(tomorrow);
} else if (filter === 'week') {
const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
query += ' WHERE a.date >= ? AND a.date <= ?'; params.push(today, nextWeek);
}

query += ' ORDER BY a.date DESC, a.time ASC';
db.all(query, params, (err, rows) => {
if (err) return res.status(500).json({ success: false, error: err.message });
res.json({ success: true, data: rows });
});
});

router.post('/', (req, res) => {
const { serviceId, masterId, date, time, clientName, phone, email, comment } = req.body;
if (!serviceId || !masterId || !date || !time || !clientName || !phone) {
return res.status(400).json({ success: false, message: 'Заполните обязательные поля.' });
}

db.get('SELECT id FROM appointments WHERE master_id = ? AND date = ? AND time = ? AND status != "cancelled"', [masterId, date, time], (err, existing) => {
if (err) return res.status(500).json({ success: false, error: err.message });
if (existing) return res.status(409).json({ success: false, message: 'Слот уже занят.' });

const bookingNum = generateBookingNumber();
db.run(
\`INSERT INTO appointments (booking_number, service_id, master_id, date, time, client_name, phone, email, comment, status)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')\`,
[bookingNum, serviceId, masterId, date, time, clientName.trim(), phone.trim(), email ? email.trim() : null, comment ? comment.trim() : null],
function (insErr) {
if (insErr) return res.status(500).json({ success: false, error: insErr.message });
db.get(
\`SELECT a.*, s.name as service_name, s.price as service_price, m.name as master_name
FROM appointments a JOIN services s ON a.service_id = s.id JOIN masters m ON a.master_id = m.id WHERE a.id = ?\`,
[this.lastID],
(fErr, record) => {
if (fErr) return res.status(500).json({ success: false, error: fErr.message });
res.status(201).json({ success: true, message: 'Запись подтверждена.', data: record });
}
);
}
);
});
});

router.patch('/:id/status', (req, res) => {
const { status } = req.body;
if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
return res.status(400).json({ success: false, message: 'Недопустимый статус.' });
}
db.run('UPDATE appointments SET status = ? WHERE id = ?', [status, req.params.id], function (err) {
if (err) return res.status(500).json({ success: false, error: err.message });
if (this.changes === 0) return res.status(404).json({ success: false, message: 'Запись не найдена.' });
res.json({ success: true, message: \`Статус изменен на \${status}\` });
});
});

router.delete('/:id', (req, res) => {
db.run('DELETE FROM appointments WHERE id = ?', [req.params.id], function (err) {
if (err) return res.status(500).json({ success: false, error: err.message });
if (this.changes === 0) return res.status(404).json({ success: false, message: 'Запись не найдена.' });
res.json({ success: true, message: 'Запись удалена.' });
});
});

module.exports = router;`,

'client/css/reset.css': `*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
html { font-size: 16px; background-color: #0b0b0c; color: #ede8df; }
body { overflow-x: hidden; line-height: 1.5; }
img { display: block; max-width: 100%; }
button, input, textarea { font: inherit; color: inherit; background: transparent; border: none; outline: none; }
button { cursor: pointer; }
a { color: inherit; text-decoration: none; }
ul { list-style: none; }`,

'client/css/variables.css': `:root {
--bg-primary: #0a0a0b;
--bg-surface: #111114;
--bg-card: rgba(22, 22, 26, 0.7);
--bg-glass: rgba(18, 18, 22, 0.65);
--text-primary: #f5f2eb;
--text-secondary: #9c9993;
--text-muted: #5e5c57;
--accent-champagne: #d4b886;
--accent-champagne-light: #ebd6b0;
--accent-gold-glow: rgba(212, 184, 134, 0.18);
--border-subtle: rgba(245, 242, 235, 0.08);
--border-light: rgba(245, 242, 235, 0.16);
--border-accent: rgba(212, 184, 134, 0.4);
--font-serif: 'Italiana', serif;
--font-sans: 'Syne', sans-serif;
--font-mono: 'Space Mono', monospace;
--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
--container-max: 1560px;
--gutter-desktop: 4rem;
}`,

'client/css/style.css': `@import url('https://fonts.googleapis.com/css2?family=Italiana&family=Space+Mono:wght@400;700&family=Syne:wght@400;500;600;700;800&display=swap');

body { font-family: var(--font-sans); background-color: var(--bg-primary); color: var(--text-primary); }
.noise-overlay { position: fixed; inset: 0; pointer-events: none; z-index: 9990; opacity: 0.035; background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E"); }
.custom-cursor { position: fixed; top: 0; left: 0; width: 8px; height: 8px; background-color: var(--accent-champagne); border-radius: 50%; pointer-events: none; z-index: 9999; transform: translate(-50%, -50%); }
.custom-cursor-follower { position: fixed; top: 0; left: 0; width: 38px; height: 38px; border: 1px solid var(--accent-champagne); border-radius: 50%; pointer-events: none; z-index: 9998; transform: translate(-50%, -50%); transition: width 0.3s, height 0.3s, background-color 0.3s; }
body.cursor-hover .custom-cursor { transform: translate(-50%, -50%) scale(0.4); }
body.cursor-hover .custom-cursor-follower { width: 64px; height: 64px; background-color: var(--accent-gold-glow); }

.preloader { position: fixed; inset: 0; background: var(--bg-primary); z-index: 10000; display: flex; flex-direction: column; justify-content: space-between; padding: 4rem; }
.preloader-top { display: flex; justify-content: space-between; font-family: var(--font-mono); font-size: 0.85rem; color: var(--text-muted); }
.preloader-title { font-family: var(--font-serif); font-size: clamp(4rem, 12vw, 10rem); text-align: center; }
.preloader-bottom { display: flex; align-items: flex-end; justify-content: space-between; }
.preloader-bar-wrap { width: 100%; max-width: 400px; height: 1px; background: var(--border-subtle); position: relative; }
.preloader-bar { position: absolute; height: 100%; width: 0%; background: var(--accent-champagne); }
.preloader-counter { font-family: var(--font-mono); font-size: 1.5rem; color: var(--accent-champagne); }

.navbar { position: fixed; top: 0; left: 0; width: 100%; z-index: 900; padding: 2.2rem var(--gutter-desktop); display: flex; justify-content: space-between; align-items: center; transition: padding 0.5s ease, background 0.5s ease; }
.navbar.scrolled { padding: 1.2rem var(--gutter-desktop); background: var(--bg-glass); backdrop-filter: blur(20px); border-bottom: 1px solid var(--border-subtle); }
.nav-brand { font-family: var(--font-serif); font-size: 1.75rem; letter-spacing: 0.2em; }
.nav-links { display: flex; gap: 3rem; align-items: center; }
.nav-link { font-size: 0.85rem; letter-spacing: 0.15em; color: var(--text-secondary); transition: color 0.3s; }
.nav-link:hover { color: var(--text-primary); }

.btn-primary-luxury { display: inline-flex; align-items: center; padding: 0.85rem 1.8rem; border: 1px solid var(--border-accent); color: var(--accent-champagne); font-size: 0.8rem; letter-spacing: 0.15em; text-transform: uppercase; position: relative; overflow: hidden; transition: color 0.4s, border-color 0.4s; }
.btn-primary-luxury::before { content: ''; position: absolute; inset: 0; background: var(--accent-champagne); transform: translateY(100%); transition: transform 0.4s var(--ease-out-expo); z-index: 0; }
.btn-primary-luxury span { position: relative; z-index: 1; }
.btn-primary-luxury:hover { color: var(--bg-primary); border-color: var(--accent-champagne); }
.btn-primary-luxury:hover::before { transform: translateY(0); }

.hero-section { position: relative; width: 100vw; height: 100vh; display: flex; align-items: center; justify-content: center; overflow: hidden; }
#webgl-canvas-container { position: absolute; inset: 0; z-index: 1; }
.hero-content { position: relative; z-index: 2; text-align: center; pointer-events: none; max-width: var(--container-max); padding: 0 2rem; }
.hero-subtitle-top { font-family: var(--font-mono); font-size: 0.85rem; letter-spacing: 0.35em; color: var(--accent-champagne); margin-bottom: 1.5rem; }
.hero-title { font-family: var(--font-serif); font-size: clamp(3.5rem, 10vw, 9.5rem); line-height: 0.92; margin-bottom: 2rem; }
.hero-title .line-wrap { overflow: hidden; display: block; }
.hero-title .char-reveal { display: inline-block; transform: translateY(110%); }
.hero-desc { max-width: 480px; margin: 0 auto 2.5rem; color: var(--text-secondary); }
.hero-cta { pointer-events: auto; }
.hero-scroll-indicator { position: absolute; bottom: 2.5rem; left: 50%; transform: translateX(-50%); z-index: 2; display: flex; flex-direction: column; align-items: center; gap: 0.75rem; font-family: var(--font-mono); font-size: 0.7rem; color: var(--text-muted); }
.scroll-line { width: 1px; height: 40px; background: linear-gradient(to bottom, var(--accent-champagne), transparent); }

.marquee-wrap { border-top: 1px solid var(--border-subtle); border-bottom: 1px solid var(--border-subtle); padding: 1.5rem 0; overflow: hidden; background: var(--bg-surface); white-space: nowrap; }
.marquee-track { display: inline-flex; gap: 2.5rem; animation: marquee 28s linear infinite; }
.marquee-track:hover { animation-play-state: paused; }
.marquee-item { font-family: var(--font-serif); font-size: 1.4rem; letter-spacing: 0.2em; color: var(--text-secondary); display: flex; align-items: center; gap: 2.5rem; }
.marquee-item::after { content: '✦'; font-size: 0.8rem; color: var(--accent-champagne); }
@keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }

.section-padding { padding: 9rem var(--gutter-desktop); max-width: var(--container-max); margin: 0 auto; }
.section-header { margin-bottom: 5rem; }
.section-num { font-family: var(--font-mono); font-size: 0.85rem; color: var(--accent-champagne); letter-spacing: 0.2em; margin-bottom: 0.5rem; }
.section-title { font-family: var(--font-serif); font-size: clamp(2.5rem, 5vw, 4.5rem); line-height: 1.05; }

.services-list { border-top: 1px solid var(--border-light); }
.service-item { border-bottom: 1px solid var(--border-subtle); padding: 2.8rem 0; display: flex; justify-content: space-between; align-items: center; cursor: pointer; transition: padding-left 0.4s var(--ease-out-expo), border-color 0.4s; }
.service-item:hover { padding-left: 2rem; border-bottom-color: var(--accent-champagne); }
.service-left { display: flex; align-items: baseline; gap: 3rem; }
.service-index { font-family: var(--font-mono); font-size: 1.1rem; color: var(--text-muted); }
.service-name { font-family: var(--font-serif); font-size: clamp(1.8rem, 3.5vw, 3.2rem); }
.service-meta { text-align: right; }
.service-price { font-family: var(--font-mono); font-size: 1.25rem; color: var(--accent-champagne); }
.service-duration { font-size: 0.85rem; color: var(--text-muted); }

.service-hover-preview { position: fixed; top: 0; left: 0; width: 340px; height: 440px; pointer-events: none; z-index: 800; border-radius: 2px; opacity: 0; transform: translate(-50%, -50%) scale(0.85); transition: opacity 0.35s, transform 0.4s var(--ease-out-expo); box-shadow: 0 25px 50px rgba(0,0,0,0.8); }
.service-hover-preview img { width: 100%; height: 100%; object-fit: cover; }
.service-hover-preview.active { opacity: 1; transform: translate(-50%, -50%) scale(1); }

.immersive-break { position: relative; height: 80vh; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.immersive-bg { position: absolute; inset: -10%; background-image: url('https://images.unsplash.com/photo-1512290900672-1f02e71dfcf8?q=80&w=1800&auto=format&fit=crop'); background-size: cover; background-position: center; filter: brightness(0.45); }
.immersive-text-wrap { position: relative; z-index: 2; text-align: center; }
.immersive-text { font-family: var(--font-serif); font-size: clamp(2rem, 5.5vw, 5rem); letter-spacing: 0.08em; }

.philosophy-section { padding: 10rem var(--gutter-desktop); background: var(--bg-surface); }
.philosophy-container { max-width: 1100px; margin: 0 auto; }
.philosophy-large-text { font-family: var(--font-serif); font-size: clamp(2.2rem, 4.5vw, 4rem); line-height: 1.35; color: var(--text-muted); }
.philosophy-large-text span.word { transition: color 0.4s; display: inline-block; }

.team-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2rem; }
.team-image-wrap { width: 100%; aspect-ratio: 3/4; overflow: hidden; margin-bottom: 1.5rem; }
.team-image-wrap img { width: 100%; height: 100%; object-fit: cover; filter: grayscale(80%); transition: transform 0.8s, filter 0.8s; }
.team-card:hover .team-image-wrap img { transform: scale(1.06); filter: grayscale(0%); }
.team-role { font-family: var(--font-mono); font-size: 0.75rem; color: var(--accent-champagne); letter-spacing: 0.15em; margin-bottom: 0.4rem; }
.team-name { font-family: var(--font-serif); font-size: 1.6rem; margin-bottom: 0.5rem; }
.team-bio { font-size: 0.85rem; color: var(--text-secondary); }

.gallery-grid { display: grid; grid-template-columns: repeat(12, 1fr); gap: 2rem; }
.gallery-item { overflow: hidden; cursor: pointer; }
.gallery-item img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.8s; }
.gallery-item:hover img { transform: scale(1.05); }
.gallery-item:nth-child(1) { grid-column: span 7; aspect-ratio: 16/10; }
.gallery-item:nth-child(2) { grid-column: span 5; aspect-ratio: 4/5; }
.gallery-item:nth-child(3) { grid-column: span 4; aspect-ratio: 3/4; }
.gallery-item:nth-child(4) { grid-column: span 8; aspect-ratio: 16/9; }

.lightbox-modal { position: fixed; inset: 0; background: rgba(6,6,7,0.96); z-index: 9995; display: flex; align-items: center; justify-content: center; opacity: 0; pointer-events: none; transition: opacity 0.4s; }
.lightbox-modal.active { opacity: 1; pointer-events: auto; }
.lightbox-content img { max-width: 85vw; max-height: 85vh; object-fit: contain; }
.lightbox-close, .lightbox-nav { position: absolute; font-size: 1.8rem; padding: 1rem; color: var(--text-primary); }
.lightbox-close { top: 2rem; right: 2rem; }
.lightbox-prev { left: 2rem; top: 50%; transform: translateY(-50%); }
.lightbox-next { right: 2rem; top: 50%; transform: translateY(-50%); }

.booking-modal { position: fixed; inset: 0; background: rgba(5,5,6,0.92); backdrop-filter: blur(25px); z-index: 9990; display: flex; align-items: center; justify-content: center; opacity: 0; pointer-events: none; transition: opacity 0.45s; padding: 1.5rem; }
.booking-modal.active { opacity: 1; pointer-events: auto; }
.booking-container { background: var(--bg-surface); border: 1px solid var(--border-light); width: 100%; max-width: 860px; box-shadow: 0 40px 100px rgba(0,0,0,0.8); }
.booking-header { padding: 2.2rem 3rem 1.5rem; border-bottom: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; }
.booking-modal-title { font-family: var(--font-serif); font-size: 2rem; }
.booking-step-indicator { font-family: var(--font-mono); font-size: 0.8rem; color: var(--accent-champagne); }
.booking-body { padding: 2.5rem 3rem; min-height: 420px; }
.booking-step { display: none; }
.booking-step.active { display: block; animation: fadeInStep 0.4s ease forwards; }
@keyframes fadeInStep { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
.booking-grid-select { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 1rem; }
.select-card { padding: 1.25rem; background: var(--bg-primary); border: 1px solid var(--border-subtle); cursor: pointer; transition: all 0.3s; }
.select-card:hover, .select-card.selected { border-color: var(--accent-champagne); background: var(--bg-card); }
.select-card-name { font-family: var(--font-serif); font-size: 1.15rem; margin-bottom: 0.4rem; }
.select-card-sub { font-size: 0.8rem; color: var(--text-muted); }
.select-card-price { font-family: var(--font-mono); font-size: 0.95rem; color: var(--accent-champagne); margin-top: 0.75rem; }
.slots-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.75rem; margin-top: 1.5rem; }
.slot-btn { padding: 0.85rem 0.5rem; border: 1px solid var(--border-subtle); background: var(--bg-primary); font-family: var(--font-mono); font-size: 0.9rem; text-align: center; }
.slot-btn:not(:disabled):hover, .slot-btn.selected { background: var(--accent-champagne); color: var(--bg-primary); }
.slot-btn:disabled { opacity: 0.2; cursor: not-allowed; text-decoration: line-through; }
.booking-form-group { margin-bottom: 1.5rem; }
.booking-label { display: block; font-family: var(--font-mono); font-size: 0.75rem; letter-spacing: 0.15em; color: var(--text-secondary); margin-bottom: 0.5rem; }
.booking-input, .booking-textarea { width: 100%; padding: 0.9rem 1rem; background: var(--bg-primary); border: 1px solid var(--border-subtle); color: var(--text-primary); font-size: 0.95rem; }
.booking-input:focus, .booking-textarea:focus { border-color: var(--accent-champagne); }
.booking-summary { background: var(--bg-primary); padding: 1.5rem; border: 1px solid var(--border-subtle); margin-bottom: 1.5rem; }
.summary-row { display: flex; justify-content: space-between; margin-bottom: 0.75rem; font-size: 0.9rem; }
.booking-footer { padding: 1.5rem 3rem 2rem; border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; }

.footer { background: #060607; border-top: 1px solid var(--border-subtle); padding: 6rem var(--gutter-desktop) 3rem; }
.footer-top { display: grid; grid-template-columns: 2fr 1fr 1fr 1.5fr; gap: 3rem; margin-bottom: 5rem; }
.footer-logo { font-family: var(--font-serif); font-size: 2.5rem; letter-spacing: 0.2em; margin-bottom: 1.2rem; }
.footer-desc { color: var(--text-secondary); font-size: 0.9rem; line-height: 1.6; }
.footer-col-title { font-family: var(--font-mono); font-size: 0.8rem; letter-spacing: 0.2em; color: var(--accent-champagne); margin-bottom: 1.5rem; }
.footer-links li { margin-bottom: 0.75rem; color: var(--text-secondary); font-size: 0.9rem; }
.footer-bottom { display: flex; justify-content: space-between; padding-top: 2rem; border-top: 1px solid var(--border-subtle); font-family: var(--font-mono); font-size: 0.75rem; color: var(--text-muted); }`,

'client/css/responsive.css': `@media (max-width: 1200px) { .team-grid { grid-template-columns: repeat(2, 1fr); gap: 3rem 2rem; } }
@media (max-width: 900px) {
:root { --gutter-desktop: 2rem; }
.nav-links, .nav-cta { display: none; }
.footer-top { grid-template-columns: 1fr 1fr; gap: 2.5rem; }
.gallery-item:nth-child(n) { grid-column: span 12; aspect-ratio: 16/11; }
.slots-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 600px) {
:root { --gutter-desktop: 1.25rem; }
.section-padding { padding: 5rem var(--gutter-desktop); }
.team-grid { grid-template-columns: 1fr; }
.service-item { flex-direction: column; align-items: flex-start; gap: 0.75rem; }
.service-meta { text-align: left; }
.footer-top { grid-template-columns: 1fr; }
.booking-body { padding: 1.5rem; }
.booking-header, .booking-footer { padding: 1.2rem 1.5rem; }
.custom-cursor, .custom-cursor-follower { display: none !important; }
}`,

'client/js/cursor.js': `export function initCustomCursor() {
if (window.matchMedia('(pointer: coarse)').matches) return;
const cursor = document.querySelector('.custom-cursor');
const follower = document.querySelector('.custom-cursor-follower');
if (!cursor || !follower) return;

let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2, followerX = mouseX, followerY = mouseY;
window.addEventListener('mousemove', (e) => {
mouseX = e.clientX; mouseY = e.clientY;
cursor.style.transform = \`translate3d(\${mouseX}px, \${mouseY}px, 0) translate(-50%, -50%)\`;
});

function render() {
followerX += (mouseX - followerX) * 0.15;
followerY += (mouseY - followerY) * 0.15;
follower.style.transform = \`translate3d(\${followerX}px, \${followerY}px, 0) translate(-50%, -50%)\`;
requestAnimationFrame(render);
}
render();

document.querySelectorAll('a, button, .service-item, .gallery-item, .select-card').forEach(el => {
el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
});
}`,

'client/js/three-scene.js': `import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.module.js';

export function initThreeHero() {
const container = document.getElementById('webgl-canvas-container');
if (!container) return;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
camera.position.z = 4.8;

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 0.5));
const light1 = new THREE.DirectionalLight(0xd4b886, 2.5);
light1.position.set(5, 5, 4);
scene.add(light1);
const light2 = new THREE.DirectionalLight(0x708090, 1.8);
light2.position.set(-5, -3, -2);
scene.add(light2);

const geometry = new THREE.TorusKnotGeometry(1.2, 0.38, 180, 48, 2, 3);
const material = new THREE.MeshPhysicalMaterial({
color: 0x18181c,
roughness: 0.12,
metalness: 0.95,
clearcoat: 1.0,
clearcoatRoughness: 0.08
});
const mesh = new THREE.Mesh(geometry, material);
scene.add(mesh);

let mouseX = 0, mouseY = 0, targetRotX = 0, targetRotY = 0;
window.addEventListener('mousemove', (e) => {
mouseX = (e.clientX / window.innerWidth) * 2 - 1;
mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
targetRotY = mouseX * 0.6;
targetRotX = -mouseY * 0.6;
}, { passive: true });

window.addEventListener('resize', () => {
if (!container) return;
camera.aspect = container.clientWidth / container.clientHeight;
camera.updateProjectionMatrix();
renderer.setSize(container.clientWidth, container.clientHeight);
});

function animate() {
requestAnimationFrame(animate);
mesh.rotation.x += 0.003 + (targetRotX - (mesh.rotation.x % (Math.PI * 2))) * 0.03;
mesh.rotation.y += 0.005 + (targetRotY - (mesh.rotation.y % (Math.PI * 2))) * 0.03;
mesh.position.y = -window.scrollY * 0.0015;
renderer.render(scene, camera);
}
animate();
}`,

'client/js/animations.js': `export function initGSAPAnimations() {
gsap.registerPlugin(ScrollTrigger);

const counterEl = document.querySelector('.preloader-counter');
const barEl = document.querySelector('.preloader-bar');
const preloader = document.querySelector('.preloader');

let count = { val: 0 };
gsap.to(count, {
val: 100,
duration: 1.5,
ease: "power2.inOut",
onUpdate: () => {
const cur = Math.floor(count.val);
if (counterEl) counterEl.textContent = \`\${cur}%\`;
if (barEl) barEl.style.width = \`\${cur}%\`;
},
onComplete: () => {
const tl = gsap.timeline();
tl.to(preloader, { yPercent: -100, duration: 1, ease: "power4.inOut" })
.to('.hero-subtitle-top', { opacity: 1, y: 0, duration: 0.8 }, "-=0.3")
.to('.hero-title .char-reveal', { y: '0%', duration: 1, stagger: 0.04, ease: "power3.out" }, "-=0.6")
.to('.hero-desc', { opacity: 1, y: 0, duration: 0.8 }, "-=0.7")
.to('.hero-cta', { opacity: 1, y: 0, duration: 0.8 }, "-=0.7");
}
});

window.addEventListener('scroll', () => {
document.querySelector('.navbar')?.classList.toggle('scrolled', window.scrollY > 80);
});

gsap.utils.toArray('.section-title').forEach(title => {
gsap.from(title, { scrollTrigger: { trigger: title, start: 'top 85%' }, y: 40, opacity: 0, duration: 1, ease: 'power3.out' });
});

gsap.to('.philosophy-large-text .word', {
scrollTrigger: { trigger: '.philosophy-section', start: 'top 70%', end: 'bottom 40%', scrub: 1 },
stagger: 0.1, color: '#f5f2eb', ease: 'none'
});
}`,

'client/js/gallery.js': `export function initGallery() {
const lightbox = document.querySelector('.lightbox-modal');
const lightboxImg = lightbox?.querySelector('img');
const items = document.querySelectorAll('.gallery-item');
let currentIndex = 0;
const images = Array.from(items).map(item => item.querySelector('img').src);

function open(idx) {
currentIndex = idx;
if (lightboxImg) lightboxImg.src = images[currentIndex];
lightbox?.classList.add('active');
document.body.style.overflow = 'hidden';
}
function close() {
lightbox?.classList.remove('active');
document.body.style.overflow = '';
}

items.forEach((item, idx) => item.addEventListener('click', () => open(idx)));
document.querySelector('.lightbox-close')?.addEventListener('click', close);
document.querySelector('.lightbox-next')?.addEventListener('click', () => { currentIndex = (currentIndex + 1) % images.length; if (lightboxImg) lightboxImg.src = images[currentIndex]; });
document.querySelector('.lightbox-prev')?.addEventListener('click', () => { currentIndex = (currentIndex - 1 + images.length) % images.length; if (lightboxImg) lightboxImg.src = images[currentIndex]; });
}`,

'client/js/booking.js': `export function initBookingSystem() {
const modal = document.querySelector('.booking-modal');
const steps = document.querySelectorAll('.booking-step');
const stepIndicator = document.querySelector('.booking-step-indicator');
const btnNext = document.querySelector('.booking-btn-next');
const btnPrev = document.querySelector('.booking-btn-prev');

let currentStep = 1;
const bookingState = {
service: null, master: null, date: new Date().toISOString().split('T')[0], time: null, name: '', phone: '', email: '', comment: ''
};

function updateStepUI() {
steps.forEach((s, idx) => s.classList.toggle('active', idx + 1 === currentStep));
if (stepIndicator) stepIndicator.textContent = \`STEP 0\${currentStep} / 05\`;
if (btnPrev) btnPrev.style.visibility = currentStep === 1 || currentStep === 6 ? 'hidden' : 'visible';
if (btnNext) {
if (currentStep === 5) btnNext.textContent = 'ПОДТВЕРДИТЬ ЗАПИСЬ';
else if (currentStep === 6) btnNext.textContent = 'ГОТОВО';
else btnNext.textContent = 'ДАЛЕЕ →';
}
}

function openModal(serviceId = null) {
modal.classList.add('active');
document.body.style.overflow = 'hidden';
currentStep = 1;
loadServices(serviceId);
updateStepUI();
}
function closeModal() {
modal.classList.remove('active');
document.body.style.overflow = '';
}

document.querySelectorAll('.open-booking-btn').forEach(btn => {
btn.addEventListener('click', (e) => {
e.preventDefault();
openModal(btn.dataset.serviceId ? parseInt(btn.dataset.serviceId, 10) : null);
});
});
document.querySelector('.booking-close')?.addEventListener('click', closeModal);

async function loadServices(autoSelectId = null) {
const container = document.getElementById('step-services-list');
if (!container) return;
const res = await fetch('/api/services');
const json = await res.json();
container.innerHTML = '';
json.data.forEach(service => {
const card = document.createElement('div');
card.className = 'select-card';
if (autoSelectId && service.id === autoSelectId) { card.classList.add('selected'); bookingState.service = service; }
card.innerHTML = \`<div class="select-card-name">\${service.name}</div><div class="select-card-sub">\${service.duration} мин</div><div class="select-card-price">\${service.price.toLocaleString('ru-RU')} ₽</div>\`;
card.addEventListener('click', () => {
document.querySelectorAll('#step-services-list .select-card').forEach(c => c.classList.remove('selected'));
card.classList.add('selected');
bookingState.service = service;
});
container.appendChild(card);
});
}

async function loadMasters() {
const container = document.getElementById('step-masters-list');
if (!container || !bookingState.service) return;
const res = await fetch(\`/api/masters?serviceId=\${bookingState.service.id}\`);
const json = await res.json();
container.innerHTML = '';
json.data.forEach((m, idx) => {
const card = document.createElement('div');
card.className = 'select-card';
if (idx === 0) { card.classList.add('selected'); bookingState.master = m; }
card.innerHTML = \`<div class="select-card-name">\${m.name}</div><div class="select-card-sub">\${m.specialization}</div>\`;
card.addEventListener('click', () => {
document.querySelectorAll('#step-masters-list .select-card').forEach(c => c.classList.remove('selected'));
card.classList.add('selected');
bookingState.master = m;
});
container.appendChild(card);
});
}

async function loadSlots() {
const container = document.getElementById('step-slots-list');
if (!container || !bookingState.master) return;
const res = await fetch(\`/api/availability?date=\${bookingState.date}&masterId=\${bookingState.master.id}\`);
const json = await res.json();
container.innerHTML = '';
bookingState.time = null;
json.slots.forEach(slot => {
const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'slot-btn';
btn.textContent = slot.time;
btn.disabled = !slot.available;
btn.addEventListener('click', () => {
document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
btn.classList.add('selected');
bookingState.time = slot.time;
});
container.appendChild(btn);
});
}

btnNext?.addEventListener('click', async () => {
if (currentStep === 1) {
if (!bookingState.service) return alert('Выберите услугу.');
await loadMasters();
currentStep = 2;
} else if (currentStep === 2) {
if (!bookingState.master) return alert('Выберите мастера.');
const dInput = document.getElementById('booking-date-input');
if (dInput) {
dInput.min = new Date().toISOString().split('T')[0];
dInput.value = bookingState.date;
dInput.onchange = (e) => { bookingState.date = e.target.value; loadSlots(); };
}
await loadSlots();
currentStep = 3;
} else if (currentStep === 3) {
if (!bookingState.time) return alert('Выберите время.');
currentStep = 4;
} else if (currentStep === 4) {
const name = document.getElementById('client-name').value.trim();
const phone = document.getElementById('client-phone').value.trim();
if (!name || phone.length < 10) return alert('Укажите имя и телефон.');
bookingState.name = name; bookingState.phone = phone;
bookingState.email = document.getElementById('client-email').value.trim();
bookingState.comment = document.getElementById('client-comment').value.trim();

const summary = document.getElementById('booking-summary-details');
if (summary) {
summary.innerHTML = \`<div class="summary-row"><span>Процедура:</span><strong>\${bookingState.service.name}</strong></div>
<div class="summary-row"><span>Специалист:</span><span>\${bookingState.master.name}</span></div>
<div class="summary-row"><span>Дата / Время:</span><span>\${bookingState.date} в \${bookingState.time}</span></div>
<div class="summary-row"><span>Гость:</span><span>\${bookingState.name} (\${bookingState.phone})</span></div>
<div class="summary-row"><span>Стоимость:</span><strong style="color:var(--accent-champagne)">\${bookingState.service.price.toLocaleString('ru-RU')} ₽</strong></div>\`;
}
currentStep = 5;
} else if (currentStep === 5) {
btnNext.disabled = true;
btnNext.textContent = 'ОФОРМЛЕНИЕ...';
try {
const response = await fetch('/api/appointments', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({
serviceId: bookingState.service.id,
masterId: bookingState.master.id,
date: bookingState.date,
time: bookingState.time,
clientName: bookingState.name,
phone: bookingState.phone,
email: bookingState.email,
comment: bookingState.comment
})
});
const result = await response.json();
btnNext.disabled = false;
if (result.success) {
const sBox = document.getElementById('step-success-box');
if (sBox) {
sBox.innerHTML = \`<div style="text-align:center; padding: 2rem 0;">
<h3 style="font-family: var(--font-serif); font-size: 2.2rem; margin-bottom: 1rem;">РИТУАЛ ПОДТВЕРЖДЕН</h3>
<p style="color: var(--text-secondary); margin-bottom: 1.5rem;">Спасибо, \${bookingState.name}. Ваш номер брони:</p>
<div style="padding: 0.75rem 2rem; border: 1px solid var(--accent-champagne); font-family: var(--font-mono); font-size: 1.3rem; color: var(--accent-champagne); display: inline-block;">\${result.data.booking_number}</div>
</div>\`;
}
currentStep = 6;
} else {
alert(result.message);
if (response.status === 409) { currentStep = 3; loadSlots(); }
}
} catch (err) {
btnNext.disabled = false;
alert('Ошибка связи с сервером.');
}
} else if (currentStep === 6) {
closeModal();
}
updateStepUI();
});

btnPrev?.addEventListener('click', () => {
if (currentStep > 1) { currentStep--; updateStepUI(); }
});
}`,

'client/js/main.js': `import { initCustomCursor } from './cursor.js';
import { initThreeHero } from './three-scene.js';
import { initGSAPAnimations } from './animations.js';
import { initGallery } from './gallery.js';
import { initBookingSystem } from './booking.js';

document.addEventListener('DOMContentLoaded', () => {
initCustomCursor();
initThreeHero();
initGSAPAnimations();
initGallery();
initBookingSystem();

const preview = document.querySelector('.service-hover-preview');
const previewImg = preview ? preview.querySelector('img') : null;
if (preview && previewImg) {
document.querySelectorAll('.service-item').forEach(item => {
item.addEventListener('mouseenter', () => {
if (item.dataset.image) previewImg.src = item.dataset.image;
preview.classList.add('active');
});
item.addEventListener('mouseleave', () => preview.classList.remove('active'));
});
window.addEventListener('mousemove', (e) => {
if (!preview.classList.contains('active')) return;
preview.style.left = \`\${e.clientX}px\`;
preview.style.top = \`\${e.clientY}px\`;
});
}
});`,

'client/index.html': `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>ÉLAN — Haute Beauté & Aesthetic Rituals | Москва</title>
<link rel="stylesheet" href="css/reset.css">
<link rel="stylesheet" href="css/variables.css">
<link rel="stylesheet" href="css/style.css">
<link rel="stylesheet" href="css/responsive.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
</head>
<body>
<div class="noise-overlay"></div>
<div class="custom-cursor"></div>
<div class="custom-cursor-follower"></div>

<div class="preloader">
<div class="preloader-top"><span>ÉLAN HAUTE BEAUTÉ</span><span>MOSCOW</span></div>
<h1 class="preloader-title">ÉLAN</h1>
<div class="preloader-bottom">
<div class="preloader-bar-wrap"><div class="preloader-bar"></div></div>
<div class="preloader-counter">0%</div>
</div>
</div>

<div class="service-hover-preview"><img src="" alt="preview"></div>

<header>
<nav class="navbar">
<a href="#" class="nav-brand">ÉLAN</a>
<ul class="nav-links">
<li><a href="#services" class="nav-link">SERVICES</a></li>
<li><a href="#philosophy" class="nav-link">PHILOSOPHY</a></li>
<li><a href="#team" class="nav-link">MASTERS</a></li>
<li><a href="#gallery" class="nav-link">GALLERY</a></li>
</ul>
<button class="btn-primary-luxury open-booking-btn"><span>BOOK APPOINTMENT</span></button>
</nav>
</header>

<main>
<section class="hero-section">
<div id="webgl-canvas-container"></div>
<div class="hero-content">
<p class="hero-subtitle-top">HAUTE BEAUTÉ STUDIO · MOSCOW</p>
<h1 class="hero-title">
<span class="line-wrap"><span class="char-reveal">BEAUTY</span></span>
<span class="line-wrap"><span class="char-reveal">IN MOTION.</span></span>
</h1>
<p class="hero-desc">Пространство бескомпромиссной эстетики и высоких стандартов ухода.</p>
<div class="hero-cta">
<button class="btn-primary-luxury open-booking-btn"><span>ЗАБРОНИРОВАТЬ ВИЗИТ</span></button>
</div>
</div>
<div class="hero-scroll-indicator"><span>EXPLORE</span><div class="scroll-line"></div></div>
</section>

<div class="marquee-wrap">
<div class="marquee-track">
<div class="marquee-item">HAUTE COIFFURE</div>
<div class="marquee-item">BOTANICAL SPA</div>
<div class="marquee-item">ARCHITECTURAL BROWS</div>
<div class="marquee-item">EDITORIAL MAKEUP</div>
<div class="marquee-item">CELLULAR LIFT</div>
</div>
</div>

<section class="section-padding" id="services">
<div class="section-header">
<div class="section-num">01 / RITUALS</div>
<h2 class="section-title">EXCLUSIVE SERVICES</h2>
</div>
<div class="services-list">
<div class="service-item open-booking-btn" data-service-id="1" data-image="https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=1200&auto=format&fit=crop">
<div class="service-left"><span class="service-index">01</span><h3 class="service-name">Haute Couture Haircut</h3></div>
<div class="service-meta"><div class="service-price">8 500 ₽</div><div class="service-duration">90 мин</div></div>
</div>
<div class="service-item open-booking-btn" data-service-id="2" data-image="https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?q=80&w=1200&auto=format&fit=crop">
<div class="service-left"><span class="service-index">02</span><h3 class="service-name">Editorial Balayage</h3></div>
<div class="service-meta"><div class="service-price">24 000 ₽</div><div class="service-duration">180 мин</div></div>
</div>
<div class="service-item open-booking-btn" data-service-id="3" data-image="https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=1200&auto=format&fit=crop">
<div class="service-left"><span class="service-index">03</span><h3 class="service-name">Japanese Manicure</h3></div>
<div class="service-meta"><div class="service-price">5 500 ₽</div><div class="service-duration">75 мин</div></div>
</div>
<div class="service-item open-booking-btn" data-service-id="4" data-image="https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=1200&auto=format&fit=crop">
<div class="service-left"><span class="service-index">04</span><h3 class="service-name">Lamination & Tint</h3></div>
<div class="service-meta"><div class="service-price">4 500 ₽</div><div class="service-duration">60 мин</div></div>
</div>
<div class="service-item open-booking-btn" data-service-id="5" data-image="https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=1200&auto=format&fit=crop">
<div class="service-left"><span class="service-index">05</span><h3 class="service-name">Red Carpet Glow</h3></div>
<div class="service-meta"><div class="service-price">11 000 ₽</div><div class="service-duration">90 мин</div></div>
</div>
</div>
</section>

<section class="immersive-break">
<div class="immersive-bg"></div>
<div class="immersive-text-wrap"><h2 class="immersive-text">BEAUTY IS NOT A PROCEDURE.<br>IT’S A RITUAL.</h2></div>
</section>

<section class="philosophy-section" id="philosophy">
<div class="philosophy-container">
<div class="section-num">02 / PHILOSOPHY</div>
<p class="philosophy-large-text">
<span class="word">Мы</span> <span class="word">не</span> <span class="word">следуем</span> <span class="word">трендам.</span>
<span class="word">В</span> <span class="word">пространстве</span> <span class="word">ÉLAN</span> <span class="word">мы</span>
<span class="word">создаем</span> <span class="word">вашу</span> <span class="word">персональную</span> <span class="word">эстетику.</span>
</p>
</div>
</section>

<section class="section-padding" id="team">
<div class="section-header"><div class="section-num">03 / ARTISTS</div><h2 class="section-title">THE MASTERS</h2></div>
<div class="team-grid">
<div class="team-card">
<div class="team-image-wrap"><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop" alt="Ева"></div>
<div class="team-role">CREATIVE DIRECTOR</div><h3 class="team-name">Ева Воронцова</h3><p class="team-bio">Экс-стилист парижской недели моды.</p>
</div>
<div class="team-card">
<div class="team-image-wrap"><img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop" alt="Марк"></div>
<div class="team-role">LEAD COLORIST</div><h3 class="team-name">Марк Миронов</h3><p class="team-bio">Автор методики рассеянного блонда.</p>
</div>
<div class="team-card">
<div class="team-image-wrap"><img src="https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=800&auto=format&fit=crop" alt="Алиса"></div>
<div class="team-role">NAIL ARTIST</div><h3 class="team-name">Алиса Ким</h3><p class="team-bio">Эксперт японского спа-ухода.</p>
</div>
<div class="team-card">
<div class="team-image-wrap"><img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=800&auto=format&fit=crop" alt="Диана"></div>
<div class="team-role">SKIN RITUALIST</div><h3 class="team-name">Диана Риччи</h3><p class="team-bio">Протоколы безоперационного лифтинга.</p>
</div>
</div>
</section>

<section class="section-padding" id="gallery">
<div class="section-header"><div class="section-num">04 / ARCHIVE</div><h2 class="section-title">THE WORKS</h2></div>
<div class="gallery-grid">
<div class="gallery-item"><img src="https://images.unsplash.com/photo-1509967419530-da38b4704bc6?q=80&w=1200&auto=format&fit=crop" alt="Look 1"></div>
<div class="gallery-item"><img src="https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?q=80&w=1000&auto=format&fit=crop" alt="Look 2"></div>
<div class="gallery-item"><img src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=1000&auto=format&fit=crop" alt="Look 3"></div>
<div class="gallery-item"><img src="https://images.unsplash.com/photo-1580618672591-eb180b1a973f?q=80&w=1400&auto=format&fit=crop" alt="Look 4"></div>
</div>
</section>
</main>

<div class="lightbox-modal">
<button class="lightbox-close">✕</button>
<button class="lightbox-nav lightbox-prev">‹</button>
<button class="lightbox-nav lightbox-next">›</button>
<div class="lightbox-content"><img src="" alt="Enlarged view"></div>
</div>

<div class="booking-modal">
<div class="booking-container">
<div class="booking-header">
<div><h2 class="booking-modal-title">ÉLAN RESERVATION</h2><div class="booking-step-indicator">STEP 01 / 05</div></div>
<button class="booking-close">✕</button>
</div>
<div class="booking-body">
<div class="booking-step active" data-step="1"><label class="booking-label">ВЫБЕРИТЕ РИТУАЛ</label><div class="booking-grid-select" id="step-services-list"></div></div>
<div class="booking-step" data-step="2"><label class="booking-label">ВЫБЕРИТЕ МАСТЕРА</label><div class="booking-grid-select" id="step-masters-list"></div></div>
<div class="booking-step" data-step="3">
<label class="booking-label">ДАТА И ВРЕМЯ</label>
<input type="date" id="booking-date-input" class="booking-input" style="margin-bottom:1.5rem;">
<div class="slots-grid" id="step-slots-list"></div>
</div>
<div class="booking-step" data-step="4">
<div class="booking-form-group"><label class="booking-label">ИМЯ *</label><input type="text" id="client-name" class="booking-input" placeholder="Виктория"></div>
<div class="booking-form-group"><label class="booking-label">ТЕЛЕФОН *</label><input type="tel" id="client-phone" class="booking-input" placeholder="+7 (999) 000-00-00"></div>
<div class="booking-form-group"><label class="booking-label">EMAIL</label><input type="email" id="client-email" class="booking-input" placeholder="client@domain.com"></div>
<div class="booking-form-group"><label class="booking-label">ПОЖЕЛАНИЯ</label><textarea id="client-comment" class="booking-textarea" rows="2"></textarea></div>
</div>
<div class="booking-step" data-step="5"><label class="booking-label">ИТОГОВЫЙ ВИЗИТ</label><div class="booking-summary" id="booking-summary-details"></div></div>
<div class="booking-step" data-step="6"><div id="step-success-box"></div></div>
</div>
<div class="booking-footer">
<button type="button" class="btn-primary-luxury booking-btn-prev" style="visibility:hidden;"><span>← НАЗАД</span></button>
<button type="button" class="btn-primary-luxury booking-btn-next"><span>ДАЛЕЕ →</span></button>
</div>
</div>
</div>

<footer class="footer">
<div class="footer-top">
<div><div class="footer-logo">ÉLAN</div><p class="footer-desc">Москва, Столешников переулок, 14.</p></div>
<div><div class="footer-col-title">ЧАСЫ</div><ul class="footer-links"><li>Пн — Вс: 10:00 — 22:00</li></ul></div>
<div><div class="footer-col-title">КОНТАКТЫ</div><ul class="footer-links"><li>+7 (495) 000-00-00</li></ul></div>
<div><button class="btn-primary-luxury open-booking-btn" style="width:100%;"><span>ЗАПИСАТЬСЯ</span></button></div>
</div>
<div class="footer-bottom"><div>© 2026 ÉLAN HAUTE BEAUTÉ</div></div>
</footer>

<script type="module" src="js/main.js"></script>
</body>
</html>`,

'admin/index.html': `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<title>ÉLAN Concierge — Панель управления</title>
<link rel="stylesheet" href="../css/reset.css">
<link rel="stylesheet" href="../css/variables.css">
<link rel="stylesheet" href="admin.css">
</head>
<body>
<div class="admin-layout">
<header class="admin-nav">
<div class="admin-brand">ÉLAN <span>CONCIERGE</span></div>
<div class="admin-status">● LIVE DATABASE ACTIVE</div>
</header>
<main class="admin-content">
<div class="admin-header-row">
<h1 class="admin-title">Журнал записей</h1>
<div class="admin-filters">
<button class="filter-btn active" data-filter="all">Все</button>
<button class="filter-btn" data-filter="today">Сегодня</button>
<button class="filter-btn" data-filter="tomorrow">Завтра</button>
<button class="filter-btn" data-filter="week">Неделя</button>
</div>
</div>
<div class="admin-table-wrap">
<table class="admin-table">
<thead>
<tr><th>№ БРОНИ</th><th>ДАТА/ВРЕМЯ</th><th>ГОСТЬ</th><th>ТЕЛЕФОН</th><th>УСЛУГА</th><th>МАСТЕР</th><th>ЦЕНА</th><th>СТАТУС</th><th>ДЕЙСТВИЯ</th></tr>
</thead>
<tbody id="appointments-tbody"></tbody>
</table>
</div>
</main>
</div>
<script src="admin.js"></script>
</body>
</html>`,

'admin/admin.css': `@import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@500;600;700&display=swap');
body { font-family: var(--font-sans); background: #0d0d10; color: #ede8df; padding: 2rem; }
.admin-layout { max-width: 1600px; margin: 0 auto; }
.admin-nav { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-subtle); padding-bottom: 2rem; margin-bottom: 3rem; }
.admin-brand { font-family: 'Italiana', serif; font-size: 1.8rem; }
.admin-brand span { font-family: var(--font-mono); font-size: 0.8rem; color: var(--accent-champagne); }
.admin-status { font-family: var(--font-mono); font-size: 0.75rem; color: #4ade80; }
.admin-header-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
.admin-title { font-size: 2rem; }
.admin-filters { display: flex; gap: 0.5rem; background: #141418; padding: 0.35rem; border: 1px solid var(--border-subtle); }
.filter-btn { padding: 0.5rem 1rem; font-size: 0.8rem; color: var(--text-secondary); }
.filter-btn.active, .filter-btn:hover { background: var(--bg-primary); color: var(--accent-champagne); }
.admin-table-wrap { background: #131317; border: 1px solid var(--border-subtle); overflow-x: auto; }
.admin-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
.admin-table th, .admin-table td { padding: 1.2rem 1rem; border-bottom: 1px solid var(--border-subtle); }
.admin-table th { background: #0f0f13; font-family: var(--font-mono); color: var(--text-muted); }
.badge { padding: 0.25rem 0.6rem; font-family: var(--font-mono); font-size: 0.7rem; border-radius: 2px; }
.badge-confirmed { background: rgba(74,222,128,0.15); color: #4ade80; }
.badge-completed { background: rgba(148,163,184,0.15); color: #94a3b8; }
.badge-cancelled { background: rgba(248,113,113,0.15); color: #f87171; }
.action-btn { padding: 0.35rem 0.6rem; font-size: 0.75rem; border: 1px solid var(--border-subtle); margin-right: 0.35rem; }
.action-btn:hover { border-color: var(--text-primary); }`,

'admin/admin.js': `document.addEventListener('DOMContentLoaded', () => {
const tbody = document.getElementById('appointments-tbody');
const filterBtns = document.querySelectorAll('.filter-btn');
let currentFilter = 'all';

async function fetchAppointments() {
tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; padding:3rem;">Загрузка...</td></tr>';
try {
const url = currentFilter === 'all' ? '/api/appointments' : \`/api/appointments?filter=\${currentFilter}\`;
const res = await fetch(url);
const json = await res.json();
if (!json.success || json.data.length === 0) {
tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; padding:3rem;">Записей не найдено.</td></tr>';
return;
}
tbody.innerHTML = '';
json.data.forEach(item => {
const tr = document.createElement('tr');
tr.innerHTML = \`
<td style="font-family:var(--font-mono); color:var(--accent-champagne)">\${item.booking_number}</td>
<td><strong>\${item.date}</strong> \${item.time}</td>
<td>\${item.client_name}</td>
<td style="font-family:var(--font-mono)">\${item.phone}</td>
<td>\${item.service_name}</td>
<td>\${item.master_name}</td>
<td style="font-family:var(--font-mono)">\${item.service_price.toLocaleString('ru-RU')} ₽</td>
<td><span class="badge badge-\${item.status}">\${item.status}</span></td>
<td>
\${item.status !== 'completed' ? \`<button class="action-btn" onclick="updateStatus(\${item.id}, 'completed')">Завершить</button>\` : ''}
\${item.status !== 'cancelled' ? \`<button class="action-btn" onclick="updateStatus(\${item.id}, 'cancelled')">Отменить</button>\` : ''}
<button class="action-btn" onclick="deleteAppointment(\${item.id})">Удалить</button>
</td>
\`;
tbody.appendChild(tr);
});
} catch (e) {
tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; color:#f87171;">Ошибка соединения.</td></tr>';
}
}

window.updateStatus = async (id, status) => {
await fetch(\`/api/appointments/\${id}/status\`, {
method: 'PATCH',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ status })
});
fetchAppointments();
};

window.deleteAppointment = async (id) => {
if (!confirm('Удалить запись?')) return;
await fetch(\`/api/appointments/\${id}\`, { method: 'DELETE' });
fetchAppointments();
};

filterBtns.forEach(btn => {
btn.addEventListener('click', () => {
filterBtns.forEach(b => b.classList.remove('active'));
btn.classList.add('active');
currentFilter = btn.dataset.filter;
fetchAppointments();
});
});

fetchAppointments();
});`
};

// Запись всех файлов
console.log('⚡ Разворачивание структуры ÉLAN Luxury Studio...');
Object.keys(files).forEach((filePath) => {
const dir = path.dirname(filePath);
if (!fs.existsSync(dir)) {
fs.mkdirSync(dir, { recursive: true });
}
fs.writeFileSync(filePath, files[filePath], 'utf-8');
console.log('  ✓ ' + filePath);
});

console.log('\n Все файлы успешно созданы!');
console.log('Выполните команды для старта:');
console.log('  1. npm install');
console.log('  2. npm run dev\n');