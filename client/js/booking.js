export function initBookingSystem() {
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
if (stepIndicator) stepIndicator.textContent = `STEP 0${currentStep} / 05`;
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
card.innerHTML = `<div class="select-card-name">${service.name}</div><div class="select-card-sub">${service.duration} мин</div><div class="select-card-price">${service.price.toLocaleString('ru-RU')} ₽</div>`;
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
const res = await fetch(`/api/masters?serviceId=${bookingState.service.id}`);
const json = await res.json();
container.innerHTML = '';
json.data.forEach((m, idx) => {
const card = document.createElement('div');
card.className = 'select-card';
if (idx === 0) { card.classList.add('selected'); bookingState.master = m; }
card.innerHTML = `<div class="select-card-name">${m.name}</div><div class="select-card-sub">${m.specialization}</div>`;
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
const res = await fetch(`/api/availability?date=${bookingState.date}&masterId=${bookingState.master.id}`);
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
summary.innerHTML = `<div class="summary-row"><span>Процедура:</span><strong>${bookingState.service.name}</strong></div>
<div class="summary-row"><span>Специалист:</span><span>${bookingState.master.name}</span></div>
<div class="summary-row"><span>Дата / Время:</span><span>${bookingState.date} в ${bookingState.time}</span></div>
<div class="summary-row"><span>Гость:</span><span>${bookingState.name} (${bookingState.phone})</span></div>
<div class="summary-row"><span>Стоимость:</span><strong style="color:var(--accent-champagne)">${bookingState.service.price.toLocaleString('ru-RU')} ₽</strong></div>`;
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
sBox.innerHTML = `<div style="text-align:center; padding: 2rem 0;">
<h3 style="font-family: var(--font-serif); font-size: 2.2rem; margin-bottom: 1rem;">РИТУАЛ ПОДТВЕРЖДЕН</h3>
<p style="color: var(--text-secondary); margin-bottom: 1.5rem;">Спасибо, ${bookingState.name}. Ваш номер брони:</p>
<div style="padding: 0.75rem 2rem; border: 1px solid var(--accent-champagne); font-family: var(--font-mono); font-size: 1.3rem; color: var(--accent-champagne); display: inline-block;">${result.data.booking_number}</div>
</div>`;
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
}