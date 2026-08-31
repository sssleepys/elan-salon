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
console.log('\n==============================================');
console.log(' ✦ ÉLAN Luxury Beauty Studio Engine Active ✦ ');
console.log(` Client: http://localhost:${PORT}`);
console.log(` Admin: http://localhost:${PORT}/admin`);
console.log('==============================================\n');
});