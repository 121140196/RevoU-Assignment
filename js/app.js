/* ============================================================
   LIFE DASHBOARD — app.js
   Features:
     - Live clock & date
     - Greeting by time of day
     - Custom name in greeting          [Challenge 2]
     - Focus / Pomodoro timer (custom duration) [Challenge 3 - Change Pomodoro time]
     - To-Do list (add, edit, delete, complete, duplicate guard, sort) [Challenge 4+5]
     - Quick links (add, delete, localStorage)
     - Light / Dark mode toggle         [Challenge 1]
   ============================================================ */

'use strict';

/* ── STORAGE HELPERS ─────────────────────────────────────────── */
const store = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full */ }
  }
};

/* ── DOM REFERENCES ──────────────────────────────────────────── */
const $ = id => document.getElementById(id);

// Greeting
const clockEl      = $('clock');
const greetingEl   = $('greeting');
const dateEl       = $('current-date');
const displayName  = $('display-name');
const editNameBtn  = $('edit-name-btn');
const nameForm     = $('name-form');
const nameInput    = $('name-input');
const saveNameBtn  = $('save-name-btn');
const cancelNameBtn= $('cancel-name-btn');

// Theme
const themeToggle  = $('theme-toggle');
const themeIcon    = $('theme-icon');

// Timer
const timerDisplay  = $('timer-display');
const timerStart    = $('timer-start');
const timerStop     = $('timer-stop');
const timerReset    = $('timer-reset');
const timerDuration = $('timer-duration');
const timerSet      = $('timer-set');
const timerStatus   = $('timer-status');

// To-Do
const todoForm    = $('todo-form');
const todoInput   = $('todo-input');
const todoList    = $('todo-list');
const todoEmpty   = $('todo-empty');
const sortSelect  = $('sort-select');

// Edit modal
const editModal   = $('edit-modal');
const editInput   = $('edit-input');
const modalSave   = $('modal-save');
const modalCancel = $('modal-cancel');

// Links
const linkForm    = $('link-form');
const linkName    = $('link-name');
const linkUrl     = $('link-url');
const linksGrid   = $('links-grid');
const linksEmpty  = $('links-empty');

/* ═══════════════════════════════════════════════════════════════
   1. CLOCK & GREETING
═══════════════════════════════════════════════════════════════ */
const DAYS   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];

function pad(n) { return String(n).padStart(2, '0'); }

function getGreeting(hour) {
  if (hour >= 5  && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 21) return 'Good evening';
  return 'Good night';
}

function updateClock() {
  const now  = new Date();
  const h    = now.getHours();
  const m    = pad(now.getMinutes());
  const s    = pad(now.getSeconds());

  // 12-hour clock with AM/PM
  const h12  = h % 12 || 12;
  const ampm = h < 12 ? 'AM' : 'PM';
  clockEl.textContent = `${pad(h12)}:${m}:${s} ${ampm}`;

  // Date
  const day  = DAYS[now.getDay()];
  const date = now.getDate();
  const mon  = MONTHS[now.getMonth()];
  const yr   = now.getFullYear();
  dateEl.textContent = `${day}, ${mon} ${date}, ${yr}`;

  // Greeting
  const name = store.get('userName', '');
  const greet = getGreeting(h);
  greetingEl.textContent = name ? `${greet}, ${name}!` : `${greet}!`;
}

setInterval(updateClock, 1000);
updateClock();

/* ── Custom Name ─────────────────────────────────────────────── */
function renderDisplayName() {
  const name = store.get('userName', '');
  displayName.textContent = name ? `👤 ${name}` : '(no name set)';
}

editNameBtn.addEventListener('click', () => {
  nameInput.value = store.get('userName', '');
  nameForm.classList.remove('hidden');
  nameInput.focus();
});

saveNameBtn.addEventListener('click', () => {
  const val = nameInput.value.trim();
  store.set('userName', val);
  renderDisplayName();
  nameForm.classList.add('hidden');
  updateClock(); // refresh greeting immediately
});

cancelNameBtn.addEventListener('click', () => {
  nameForm.classList.add('hidden');
});

nameInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') saveNameBtn.click();
  if (e.key === 'Escape') cancelNameBtn.click();
});

renderDisplayName();

/* ═══════════════════════════════════════════════════════════════
   2. LIGHT / DARK MODE
═══════════════════════════════════════════════════════════════ */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
  store.set('theme', theme);
}

// Load saved or prefer-system theme
const savedTheme = store.get('theme');
if (savedTheme) {
  applyTheme(savedTheme);
} else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
  applyTheme('dark');
}

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

/* ═══════════════════════════════════════════════════════════════
   3. FOCUS TIMER (Pomodoro – custom duration)
═══════════════════════════════════════════════════════════════ */
let timerSeconds  = 25 * 60;
let timerInterval = null;
let timerRunning  = false;
let timerTotal    = 25 * 60; // used for progress tracking

function formatTime(totalSec) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${pad(m)}:${pad(s)}`;
}

function renderTimer() {
  timerDisplay.textContent = formatTime(timerSeconds);
}

function startTimer() {
  if (timerRunning) return;
  timerRunning = true;
  timerDisplay.classList.add('running');
  timerDisplay.classList.remove('finished');
  timerStatus.textContent = '🍅 Focus session in progress…';
  timerStart.disabled = true;

  timerInterval = setInterval(() => {
    timerSeconds--;
    renderTimer();

    if (timerSeconds <= 0) {
      clearInterval(timerInterval);
      timerRunning = false;
      timerDisplay.classList.remove('running');
      timerDisplay.classList.add('finished');
      timerDisplay.textContent = 'Done!';
      timerStatus.textContent = '✅ Session complete! Take a break.';
      timerStart.disabled = false;

      // Browser notification (if permission granted)
      if (Notification.permission === 'granted') {
        new Notification('Focus session complete!', {
          body: 'Time for a break. Great work!',
          icon: ''
        });
      }
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
  timerDisplay.classList.remove('running');
  timerStart.disabled = false;
  timerStatus.textContent = '⏸ Paused.';
}

function resetTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
  timerSeconds = timerTotal;
  timerDisplay.classList.remove('running', 'finished');
  timerStart.disabled = false;
  renderTimer();
  timerStatus.textContent = '';
}

timerStart.addEventListener('click', startTimer);
timerStop.addEventListener('click',  stopTimer);
timerReset.addEventListener('click', resetTimer);

timerSet.addEventListener('click', () => {
  const mins = parseInt(timerDuration.value, 10);
  if (!mins || mins < 1 || mins > 120) {
    timerStatus.textContent = '⚠️ Enter a value between 1 and 120 minutes.';
    return;
  }
  resetTimer();
  timerTotal   = mins * 60;
  timerSeconds = timerTotal;
  renderTimer();
  timerStatus.textContent = `Timer set to ${mins} minute${mins !== 1 ? 's' : ''}.`;
});

// Request notification permission on first interaction
document.addEventListener('click', () => {
  if (Notification.permission === 'default') Notification.requestPermission();
}, { once: true });

renderTimer();

/* ═══════════════════════════════════════════════════════════════
   4. TO-DO LIST
═══════════════════════════════════════════════════════════════ */
let tasks = store.get('tasks', []); // [{ id, text, done }]
let editingId = null;

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

/* ── Duplicate guard ─────────────────────────────────────────── */
function isDuplicate(text) {
  return tasks.some(t => t.text.trim().toLowerCase() === text.trim().toLowerCase());
}

/* ── Sort helper ─────────────────────────────────────────────── */
function getSortedTasks() {
  const mode = sortSelect.value;
  const copy = [...tasks];
  if (mode === 'az')     return copy.sort((a, b) => a.text.localeCompare(b.text));
  if (mode === 'za')     return copy.sort((a, b) => b.text.localeCompare(a.text));
  if (mode === 'active') return copy.sort((a, b) => a.done - b.done);
  if (mode === 'done')   return copy.sort((a, b) => b.done - a.done);
  return copy; // default: insertion order
}

/* ── Render ──────────────────────────────────────────────────── */
function renderTasks() {
  todoList.innerHTML = '';
  const sorted = getSortedTasks();

  if (sorted.length === 0) {
    todoEmpty.classList.remove('hidden');
    return;
  }
  todoEmpty.classList.add('hidden');

  sorted.forEach(task => {
    const li = document.createElement('li');
    li.className = `todo-item${task.done ? ' done' : ''}`;
    li.dataset.id = task.id;

    li.innerHTML = `
      <input type="checkbox" class="todo-checkbox" ${task.done ? 'checked' : ''}
             aria-label="Mark task complete" />
      <span class="todo-text">${escapeHtml(task.text)}</span>
      <div class="todo-actions">
        <button class="btn btn--ghost btn--sm edit-btn"   title="Edit task">✏️</button>
        <button class="btn btn--danger btn--sm delete-btn" title="Delete task">🗑️</button>
      </div>
    `;
    todoList.appendChild(li);
  });
}

/* ── Escape HTML (XSS guard) ─────────────────────────────────── */
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ── Save & re-render ────────────────────────────────────────── */
function saveTasks() {
  store.set('tasks', tasks);
  renderTasks();
}

/* ── Add task ────────────────────────────────────────────────── */
todoForm.addEventListener('submit', e => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  if (isDuplicate(text)) {
    todoInput.setCustomValidity('Duplicate task!');
    todoInput.reportValidity();
    setTimeout(() => todoInput.setCustomValidity(''), 2000);
    return;
  }

  tasks.push({ id: generateId(), text, done: false });
  saveTasks();
  todoInput.value = '';
  todoInput.focus();
});

/* ── Task interactions (checkbox, edit, delete) via delegation ── */
todoList.addEventListener('click', e => {
  const li = e.target.closest('.todo-item');
  if (!li) return;
  const id = li.dataset.id;

  if (e.target.classList.contains('todo-checkbox')) {
    const task = tasks.find(t => t.id === id);
    if (task) { task.done = e.target.checked; saveTasks(); }
    return;
  }

  if (e.target.classList.contains('edit-btn') || e.target.closest('.edit-btn')) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    editingId = id;
    editInput.value = task.text;
    editModal.classList.remove('hidden');
    editInput.focus();
    return;
  }

  if (e.target.classList.contains('delete-btn') || e.target.closest('.delete-btn')) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    return;
  }
});

/* ── Edit modal ──────────────────────────────────────────────── */
modalSave.addEventListener('click', () => {
  const newText = editInput.value.trim();
  if (!newText) return;

  const task = tasks.find(t => t.id === editingId);
  if (!task) { closeModal(); return; }

  // Duplicate check (allow saving same text for same task)
  const duplicate = tasks.some(t => t.id !== editingId &&
    t.text.trim().toLowerCase() === newText.toLowerCase());

  if (duplicate) {
    editInput.setCustomValidity('A task with this name already exists!');
    editInput.reportValidity();
    setTimeout(() => editInput.setCustomValidity(''), 2000);
    return;
  }

  task.text = newText;
  saveTasks();
  closeModal();
});

modalCancel.addEventListener('click', closeModal);
editModal.addEventListener('click', e => { if (e.target === editModal) closeModal(); });

editInput.addEventListener('keydown', e => {
  if (e.key === 'Enter')  modalSave.click();
  if (e.key === 'Escape') closeModal();
});

function closeModal() {
  editModal.classList.add('hidden');
  editingId = null;
}

/* ── Sort ────────────────────────────────────────────────────── */
sortSelect.addEventListener('change', renderTasks);

// Initial render
renderTasks();

/* ═══════════════════════════════════════════════════════════════
   5. QUICK LINKS
═══════════════════════════════════════════════════════════════ */
let links = store.get('links', []); // [{ id, name, url }]

function renderLinks() {
  linksGrid.innerHTML = '';

  if (links.length === 0) {
    linksEmpty.classList.remove('hidden');
    return;
  }
  linksEmpty.classList.add('hidden');

  links.forEach(link => {
    // Build favicon URL
    let faviconUrl = '';
    try {
      const origin = new URL(link.url).origin;
      faviconUrl = `https://www.google.com/s2/favicons?domain=${origin}&sz=16`;
    } catch { /* invalid url, skip favicon */ }

    const chip = document.createElement('div');
    chip.className = 'link-chip-wrapper';
    chip.style.display = 'inline-flex';
    chip.style.alignItems = 'center';

    const anchor = document.createElement('a');
    anchor.className = 'link-chip';
    anchor.href = link.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';

    if (faviconUrl) {
      const img = document.createElement('img');
      img.src = faviconUrl;
      img.width = 14;
      img.height = 14;
      img.style.borderRadius = '2px';
      img.onerror = () => img.remove(); // hide if favicon fails
      anchor.appendChild(img);
    }

    anchor.appendChild(document.createTextNode(escapeHtml(link.name)));

    const delBtn = document.createElement('button');
    delBtn.className = 'link-delete';
    delBtn.title = 'Remove link';
    delBtn.textContent = '✕';
    delBtn.dataset.id = link.id;

    anchor.appendChild(delBtn);
    chip.appendChild(anchor);
    linksGrid.appendChild(chip);
  });
}

function saveLinks() {
  store.set('links', links);
  renderLinks();
}

linkForm.addEventListener('submit', e => {
  e.preventDefault();
  const name = linkName.value.trim();
  let   url  = linkUrl.value.trim();
  if (!name || !url) return;

  // Auto-prepend https:// if missing
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

  // Basic URL validation
  try { new URL(url); } catch {
    linkUrl.setCustomValidity('Please enter a valid URL.');
    linkUrl.reportValidity();
    setTimeout(() => linkUrl.setCustomValidity(''), 2000);
    return;
  }

  links.push({ id: generateId(), name, url });
  saveLinks();
  linkName.value = '';
  linkUrl.value  = '';
  linkName.focus();
});

// Delete link via event delegation on the grid
linksGrid.addEventListener('click', e => {
  const btn = e.target.closest('.link-delete');
  if (!btn) return;
  e.preventDefault(); // don't follow anchor
  links = links.filter(l => l.id !== btn.dataset.id);
  saveLinks();
});

// Initial render
renderLinks();
