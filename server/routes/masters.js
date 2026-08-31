const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
const { serviceId } = req.query;
if (serviceId) {
const query = `SELECT m.* FROM masters m JOIN master_services ms ON m.id = ms.master_id WHERE ms.service_id = ? ORDER BY m.id ASC`;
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

module.exports = router;