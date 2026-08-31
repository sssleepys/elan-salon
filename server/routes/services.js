const express = require('express');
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

module.exports = router;