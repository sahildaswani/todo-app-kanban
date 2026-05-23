/* Todo App — Vanilla ES6+ */

const STORAGE_KEY = 'todos';

let todos = [];
let filter = 'all';

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => ctx.querySelectorAll(sel);

/* ---------- Storage ---------- */
function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore corrupt storage
  }
  return [];
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

/* ---------- State ---------- */
function addTodo(text) {
  const t = text.trim();
  if (!t) return;
  todos.push({ id: Date.now(), text: t, completed: false });
  saveTodos();
  render();
}

function toggleTodo(id) {
  const todo = todos.find(x => x.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    render();
  }
}

function deleteTodo(id) {
  todos = todos.filter(x => x.id !== id);
  saveTodos();
  render();
}

function clearCompleted() {
  todos = todos.filter(x => !x.completed);
  saveTodos();
  render();
}

function setFilter(f) {
  filter = f;
  render();
}

/* ---------- Rendering ---------- */
function render() {
  const listEl = $('#todo-list');
  const footerEl = $('#todo-footer');
  const countEl = $('#todo-count');
  const clearBtn = $('#btn-clear');

  const filtered = todos.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  // List
  if (todos.length === 0) {
    listEl.innerHTML = '<li class="empty-state">No todos yet. Add one above!</li>';
  } else if (filtered.length === 0) {
    const msg = filter === 'completed' ? 'No completed todos.' : 'No active todos.';
    listEl.innerHTML = `<li class="empty-state">${msg}</li>`;
  } else {
    listEl.innerHTML = filtered.map(t => `
      <li class="todo-item ${t.completed ? 'completed' : ''}" data-id="${t.id}">
        <input
          type="checkbox"
          class="todo-check"
          ${t.completed ? 'checked' : ''}
          aria-label="Mark ${escapeHtml(t.text)} as ${t.completed ? 'active' : 'completed'}"
        />
        <span class="todo-text">${escapeHtml(t.text)}</span>
        <button class="btn-delete" aria-label="Delete ${escapeHtml(t.text)}">×</button>
      </li>
    `).join('');
  }

  // Footer visibility
  footerEl.hidden = todos.length === 0;

  // Count
  const activeCount = todos.filter(t => !t.completed).length;
  countEl.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;

  // Clear button
  const completedCount = todos.length - activeCount;
  clearBtn.hidden = completedCount === 0;
  clearBtn.disabled = completedCount === 0;

  // Filter buttons
  $$('.filter-btn').forEach(btn => {
    const isActive = btn.dataset.filter === filter;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', isActive);
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ---------- Event delegation ---------- */
$('#todo-form').addEventListener('submit', e => {
  e.preventDefault();
  const input = $('#todo-input');
  addTodo(input.value);
  input.value = '';
  input.focus();
});

$('#todo-list').addEventListener('click', e => {
  const item = e.target.closest('.todo-item');
  if (!item) return;
  const id = Number(item.dataset.id);

  if (e.target.classList.contains('btn-delete')) {
    deleteTodo(id);
  } else if (e.target.classList.contains('todo-check')) {
    toggleTodo(id);
  }
});

$('#todo-list').addEventListener('change', e => {
  if (e.target.classList.contains('todo-check')) {
    const item = e.target.closest('.todo-item');
    if (item) toggleTodo(Number(item.dataset.id));
  }
});

$('.filters').addEventListener('click', e => {
  if (e.target.classList.contains('filter-btn')) {
    setFilter(e.target.dataset.filter);
  }
});

$('#btn-clear').addEventListener('click', clearCompleted);

/* ---------- Init ---------- */
todos = loadTodos();
render();
