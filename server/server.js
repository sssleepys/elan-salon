const express = require('express');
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

// Статика для сайта и админки
app.use(express.static(path.join(__dirname, '..', 'client')));
app.use('/admin', express.static(path.join(__dirname, '..', 'admin')));

// API маршруты
app.use('/api/services', servicesRouter);
app.use('/api/masters', mastersRouter);
app.use('/api/availability', availabilityRouter);
app.use('/api/appointments', appointmentsRouter);

// Страница админки
app.get('/admin', (req, res) => {
res.sendFile(path.join(__dirname, '..', 'admin', 'index.html'));
});

// Главный сайт (все остальные маршруты)
app.get('*', (req, res) => {
res.sendFile(path.join(__dirname, '..', 'client', 'index.html'));
});

// Слушаем 0.0.0.0 для работы на хостинге
app.listen(PORT, '0.0.0.0', () => {
console.log('\n==============================================');
console.log(' ✦ ÉLAN Luxury Beauty Studio Engine Active ✦ ');
console.log(` Server running on port ${PORT}`);
console.log('==============================================\n');
});