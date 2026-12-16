const $ = id => document.getElementById(id);
let tasks = JSON.parse(localStorage.getItem('my-day-tasks') || '[]');

function render() {
  localStorage.setItem('my-day-tasks', JSON.stringify(tasks));
  $('tasks').replaceChildren();

  tasks.forEach((t, i) => {
    const li = document.createElement('li'),
      c = document.createElement('input'),
      s = document.createElement('span'),
      b = document.createElement('button');

    c.type = 'checkbox';
    c.style.flex = 'none';
    c.style.minWidth = '0';
    c.checked = t.done;
    c.setAttribute('aria-label', 'Выполнено: ' + t.text);
    s.textContent = t.text;
    s.className = t.done ? 'done' : '';

    c.onchange = () => {
      t.done = c.checked;
      render();
    };

    b.textContent = 'Удалить';
    b.onclick = () => {
      tasks.splice(i, 1);
      render();
    };

    li.append(c, s, b);
    $('tasks').append(li);
  });
}

render();

$('form').onsubmit = e => {
  e.preventDefault();
  const text = $('task').value.trim();

  if (text) {
    tasks.push({
      text,
      done: false
    });
    $('task').value = '';
    render();
  }
};

function status() {
  $('status').textContent = navigator.onLine
    ? 'В сети'
    : 'Офлайн — приложение доступно';
}

window.addEventListener('online', status);
window.addEventListener('offline', status);
status();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () =>
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('Service Worker registered', reg.scope))
      .catch(err => console.error('SW registration failed:', err))
  );
}

let promptEvent;

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  promptEvent = e;
  $('install').hidden = false;
});

$('install').onclick = async () => {
  if (promptEvent) {
    await promptEvent.prompt();
    promptEvent = null;
    $('install').hidden = true;
  }
};

window.addEventListener('appinstalled', () => {
  $('install').hidden = true;
});
