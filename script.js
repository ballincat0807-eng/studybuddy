const $ = (selector) => document.querySelector(selector);

$('#today').textContent = new Intl.DateTimeFormat(undefined, {
  weekday: 'long', month: 'long', day: 'numeric'
}).format(new Date());

// Tasks are stored locally in this browser; nothing is sent to a server.
let tasks = JSON.parse(localStorage.getItem('studybuddy-tasks') || '[]');

function saveTasks() {
  localStorage.setItem('studybuddy-tasks', JSON.stringify(tasks));
  renderTasks();
}

function renderTasks() {
  const list = $('#task-list');
  list.innerHTML = '';
  tasks.forEach((task) => {
    const item = document.createElement('li');
    if (task.done) item.classList.add('done');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', `Mark ${task.text} as ${task.done ? 'not done' : 'done'}`);
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      saveTasks();
    });

    const text = document.createElement('span');
    text.className = 'task-text';
    text.textContent = task.text;

    const remove = document.createElement('button');
    remove.className = 'delete';
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Delete ${task.text}`);
    remove.addEventListener('click', () => {
      tasks = tasks.filter((entry) => entry.id !== task.id);
      saveTasks();
    });

    item.append(checkbox, text, remove);
    list.append(item);
  });
  $('#task-count').textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;
  $('#task-empty').classList.toggle('hidden', tasks.length > 0);
}

$('#task-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const text = $('#task-input').value.trim();
  if (!text) return;
  tasks.push({ id: crypto.randomUUID(), text, done: false });
  $('#task-input').value = '';
  saveTasks();
});
renderTasks();

// Focus timer
const DURATION = 25 * 60;
let remaining = DURATION;
let interval = null;

function renderTimer() {
  const minutes = Math.floor(remaining / 60).toString().padStart(2, '0');
  const seconds = (remaining % 60).toString().padStart(2, '0');
  $('#timer').textContent = `${minutes}:${seconds}`;
}
function stopTimer() {
  clearInterval(interval);
  interval = null;
  $('#timer-toggle').textContent = 'Resume focusing';
}
$('#timer-toggle').addEventListener('click', () => {
  if (interval) {
    stopTimer();
    $('#timer-hint').textContent = 'Paused. Take your time.';
    return;
  }
  $('#timer-toggle').textContent = 'Pause';
  $('#timer-hint').textContent = 'One step at a time.';
  interval = setInterval(() => {
    remaining -= 1;
    renderTimer();
    if (remaining <= 0) {
      stopTimer();
      $('#timer-toggle').textContent = 'Start again';
      $('#timer-hint').textContent = 'Lovely work. Take a short break!';
    }
  }, 1000);
});
$('#timer-reset').addEventListener('click', () => {
  stopTimer();
  remaining = DURATION;
  renderTimer();
  $('#timer-toggle').textContent = 'Start focusing';
  $('#timer-hint').textContent = 'You’ve got this.';
});
renderTimer();

// Notes are saved locally on this device.
$('#notes').value = localStorage.getItem('studybuddy-notes') || '';
$('#notes').addEventListener('input', () => {
  localStorage.setItem('studybuddy-notes', $('#notes').value);
  $('#save-status').textContent = 'Saved just now';
});
