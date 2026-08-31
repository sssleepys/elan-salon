const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname, 'data');
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const db = new sqlite3.Database(path.join(dbDir, 'elan.db'));

db.serialize(() => {
db.run('PRAGMA foreign_keys = ON;');

db.run(`CREATE TABLE IF NOT EXISTS services (
id INTEGER PRIMARY KEY AUTOINCREMENT,
category TEXT NOT NULL,
name TEXT NOT NULL,
code TEXT UNIQUE NOT NULL,
description TEXT NOT NULL,
duration INTEGER NOT NULL,
price INTEGER NOT NULL,
image_url TEXT NOT NULL
)`);

db.run(`CREATE TABLE IF NOT EXISTS masters (
id INTEGER PRIMARY KEY AUTOINCREMENT,
name TEXT NOT NULL,
specialization TEXT NOT NULL,
experience_years INTEGER NOT NULL,
bio TEXT NOT NULL,
image_url TEXT NOT NULL
)`);

db.run(`CREATE TABLE IF NOT EXISTS master_services (
master_id INTEGER,
service_id INTEGER,
PRIMARY KEY (master_id, service_id),
FOREIGN KEY (master_id) REFERENCES masters(id) ON DELETE CASCADE,
FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
)`);

db.run(`CREATE TABLE IF NOT EXISTS appointments (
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
)`);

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

module.exports = db;