const express = require('express');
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

module.exports = router;