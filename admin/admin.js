document.addEventListener('DOMContentLoaded', () => {
const tbody = document.getElementById('appointments-tbody');
const filterBtns = document.querySelectorAll('.filter-btn');
let currentFilter = 'all';

async function fetchAppointments() {
tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; padding:3rem;">Загрузка...</td></tr>';
try {
const url = currentFilter === 'all' ? '/api/appointments' : `/api/appointments?filter=${currentFilter}`;
const res = await fetch(url);
const json = await res.json();
if (!json.success || json.data.length === 0) {
tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; padding:3rem;">Записей не найдено.</td></tr>';
return;
}
tbody.innerHTML = '';
json.data.forEach(item => {
const tr = document.createElement('tr');
tr.innerHTML = `
<td style="font-family:var(--font-mono); color:var(--accent-champagne)">${item.booking_number}</td>
<td><strong>${item.date}</strong> ${item.time}</td>
<td>${item.client_name}</td>
<td style="font-family:var(--font-mono)">${item.phone}</td>
<td>${item.service_name}</td>
<td>${item.master_name}</td>
<td style="font-family:var(--font-mono)">${item.service_price.toLocaleString('ru-RU')} ₽</td>
<td><span class="badge badge-${item.status}">${item.status}</span></td>
<td>
${item.status !== 'completed' ? `<button class="action-btn" onclick="updateStatus(${item.id}, 'completed')">Завершить</button>` : ''}
${item.status !== 'cancelled' ? `<button class="action-btn" onclick="updateStatus(${item.id}, 'cancelled')">Отменить</button>` : ''}
<button class="action-btn" onclick="deleteAppointment(${item.id})">Удалить</button>
</td>
`;
tbody.appendChild(tr);
});
} catch (e) {
tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; color:#f87171;">Ошибка соединения.</td></tr>';
}
}

window.updateStatus = async (id, status) => {
await fetch(`/api/appointments/${id}/status`, {
method: 'PATCH',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ status })
});
fetchAppointments();
};

window.deleteAppointment = async (id) => {
if (!confirm('Удалить запись?')) return;
await fetch(`/api/appointments/${id}`, { method: 'DELETE' });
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
});