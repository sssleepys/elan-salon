const express = require('express');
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
let query = `SELECT a.*, s.name as service_name, s.price as service_price, m.name as master_name
FROM appointments a JOIN services s ON a.service_id = s.id JOIN masters m ON a.master_id = m.id`;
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
`INSERT INTO appointments (booking_number, service_id, master_id, date, time, client_name, phone, email, comment, status)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')`,
[bookingNum, serviceId, masterId, date, time, clientName.trim(), phone.trim(), email ? email.trim() : null, comment ? comment.trim() : null],
function (insErr) {
if (insErr) return res.status(500).json({ success: false, error: insErr.message });
db.get(
`SELECT a.*, s.name as service_name, s.price as service_price, m.name as master_name
FROM appointments a JOIN services s ON a.service_id = s.id JOIN masters m ON a.master_id = m.id WHERE a.id = ?`,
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
res.json({ success: true, message: `Статус изменен на ${status}` });
});
});

router.delete('/:id', (req, res) => {
db.run('DELETE FROM appointments WHERE id = ?', [req.params.id], function (err) {
if (err) return res.status(500).json({ success: false, error: err.message });
if (this.changes === 0) return res.status(404).json({ success: false, message: 'Запись не найдена.' });
res.json({ success: true, message: 'Запись удалена.' });
});
});

module.exports = router;