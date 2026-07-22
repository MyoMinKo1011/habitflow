const defaultHabits = [
  { id: 1, name: 'Drink 8 glasses of water', detail: 'Wellness · Daily', icon: '◒', color: 'peach', streak: 7, done: true },
  { id: 2, name: 'Morning meditation', detail: 'Wellness · 10 minutes', icon: '♧', color: 'mint', streak: 12, done: true },
  { id: 3, name: 'Read 20 pages', detail: 'Focus · Daily', icon: '⌁', color: 'lilac', streak: 4, done: true },
  { id: 4, name: 'Take a mindful walk', detail: 'Wellness · 30 minutes', icon: '☼', color: 'yellow', streak: 2, done: false },
  { id: 5, name: 'Plan tomorrow', detail: 'Focus · Evening', icon: '✦', color: 'sky', streak: 5, done: false }
];

let habits = JSON.parse(localStorage.getItem('habitflow-habits') || 'null') || defaultHabits;
let selectedIcon = '✦';
const $ = (selector) => document.querySelector(selector);

function save() { localStorage.setItem('habitflow-habits', JSON.stringify(habits)); }

function renderHabits() {
  const list = $('#habitList');
  if (!habits.length) { list.innerHTML = '<div class="empty-state">Your habit list is ready for a fresh start. Add your first habit above.</div>'; }
  else {
    list.innerHTML = habits.map((habit) => `
      <article class="habit-item ${habit.done ? 'done' : ''}">
        <button class="habit-check" data-action="toggle" data-id="${habit.id}" aria-label="Mark ${habit.name} ${habit.done ? 'incomplete' : 'complete'}">${habit.done ? '✓' : ''}</button>
        <div class="habit-icon ${habit.color}">${habit.icon}</div>
        <div class="habit-details"><strong>${escapeHtml(habit.name)}</strong><span>${escapeHtml(habit.detail)}</span></div>
        <div class="habit-streak"><b>♨</b> ${habit.streak} day${habit.streak === 1 ? '' : 's'}</div>
        <button class="habit-menu" data-action="delete" data-id="${habit.id}" aria-label="Delete ${habit.name}">•••</button>
      </article>`).join('');
  }
  updateProgress();
}

function updateProgress() {
  const completed = habits.filter((habit) => habit.done).length;
  const total = habits.length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  $('#completedCount').textContent = completed;
  $('#totalCount').textContent = total;
  $('#progressPercent').textContent = `${percent}%`;
  $('#ringPercent').textContent = `${percent}%`;
  $('#progressBar').style.width = `${percent}%`;
  $('#progressRing').style.background = `conic-gradient(var(--coral) 0 ${percent}%, #f4f3f7 ${percent}% 100%)`;
  $('#progressRing').setAttribute('aria-label', `${percent} percent complete`);
  $('#habitSummary').textContent = `${completed} completed · ${Math.max(total - completed, 0)} remaining`;
  $('#progressMessage').textContent = percent === 100 ? 'Every habit is checked off. What a win!' : percent >= 50 ? 'You’re building a strong rhythm. Keep going!' : 'One small step is all it takes to get started.';
}

function renderWeek() {
  const days = [{ name: 'SUN', date: 19, status: true }, { name: 'MON', date: 20, status: true }, { name: 'TUE', date: 21, status: true }, { name: 'WED', date: 22, status: true, current: true }, { name: 'THU', date: 23 }, { name: 'FRI', date: 24 }, { name: 'SAT', date: 25 }];
  $('#weekGrid').innerHTML = days.map((day) => `<div class="day-card ${day.status ? 'complete' : ''} ${day.current ? 'current' : ''}"><span class="day-name">${day.name}</span><span class="day-date">${day.date}</span><span class="day-status">${day.status ? '✓' : ''}</span></div>`).join('');
}

function escapeHtml(value) { return value.replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char])); }
function showToast(message) { const toast = $('#toast'); toast.textContent = message; toast.classList.add('show'); clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove('show'), 2600); }

$('#habitList').addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]'); if (!action) return;
  const id = Number(action.dataset.id); const habit = habits.find((item) => item.id === id); if (!habit) return;
  if (action.dataset.action === 'toggle') { habit.done = !habit.done; habit.streak += habit.done ? 1 : -1; save(); renderHabits(); showToast(habit.done ? `${habit.name} completed!` : `${habit.name} marked incomplete`); }
  if (action.dataset.action === 'delete') { habits = habits.filter((item) => item.id !== id); save(); renderHabits(); showToast('Habit removed'); }
});

function closeModal() { $('#modalBackdrop').hidden = true; document.body.style.overflow = ''; }
$('#openModal').addEventListener('click', () => { $('#modalBackdrop').hidden = false; $('#habitName').focus(); });
$('#closeModal').addEventListener('click', closeModal);
$('#modalBackdrop').addEventListener('click', (event) => { if (event.target === $('#modalBackdrop')) closeModal(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModal(); });
$('#iconPicker').addEventListener('click', (event) => { const button = event.target.closest('button'); if (!button) return; selectedIcon = button.dataset.icon; document.querySelectorAll('#iconPicker button').forEach((item) => item.classList.toggle('picked', item === button)); });
$('#habitForm').addEventListener('submit', (event) => { event.preventDefault(); const name = $('#habitName').value.trim(); if (!name) return; habits.push({ id: Date.now(), name, detail: 'Personal · Daily', icon: selectedIcon, color: ['peach', 'mint', 'lilac', 'yellow', 'sky'][habits.length % 5], streak: 0, done: false }); save(); renderHabits(); event.target.reset(); closeModal(); showToast('New habit added'); });
$('#mobileMenu').addEventListener('click', () => $('.sidebar').classList.toggle('open'));
document.querySelectorAll('.nav-item, .brand').forEach((link) => link.addEventListener('click', () => $('.sidebar').classList.remove('open')));
$('#addCollection').addEventListener('click', () => showToast('Collections are coming soon'));
$('.filter-button').addEventListener('click', () => showToast('Showing all habits'));

renderHabits(); renderWeek();
