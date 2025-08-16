const taskForm = document.getElementById('task-form');
const taskList = document.getElementById('task-list');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Request notification permission
function requestNotificationPermission() {
  if (Notification.permission !== 'granted') {
    Notification.requestPermission();
  }
}

// Save to localStorage
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Schedule reminder notification
function scheduleReminder(task) {
  if (!task.due || task.completed) return;

  const dueTime = new Date(task.due).getTime();
  const now = new Date().getTime();
  const delay = dueTime - now;

  if (delay > 0) {
    setTimeout(() => {
      if (Notification.permission === 'granted') {
        new Notification('⏰ Reminder', {
          body: `${task.title} is due now!`,
          icon: 'https://cdn-icons-png.flaticon.com/512/1077/1077976.png',
        });
      }
    }, delay);
  }
}

// Render UI
function renderTasks() {
  taskList.innerHTML = '';

  tasks.forEach((task, index) => {
    const li = document.createElement('li');

    const title = document.createElement('span');
    title.className = `task-title ${task.completed ? 'completed' : ''}`;
    title.textContent = `${task.title} ${task.due ? '⏰ ' + task.due : ''}`;

    const completeBtn = document.createElement('button');
    completeBtn.textContent = task.completed ? 'Undo' : '✔️';
    completeBtn.onclick = () => {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
    };

    const editBtn = document.createElement('button');
    editBtn.textContent = '✏️';
    editBtn.onclick = () => {
      const newTitle = prompt('Edit Task Title', task.title);
      const newDue = prompt('Edit Due Date', task.due || '');
      if (newTitle !== null) {
        task.title = newTitle;
        task.due = newDue;
        saveTasks();
        renderTasks();
        scheduleReminder(task);
      }
    };

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '🗑️';
    deleteBtn.onclick = () => {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
    };

    li.appendChild(title);
    li.appendChild(completeBtn);
    li.appendChild(editBtn);
    li.appendChild(deleteBtn);
    taskList.appendChild(li);
  });
}

// On form submit
taskForm.addEventListener('submit', e => {
  e.preventDefault();
  const title = document.getElementById('task-title').value;
  const due = document.getElementById('task-due').value;

  const task = { title, due, completed: false };
  tasks.push(task);
  saveTasks();
  renderTasks();
  scheduleReminder(task);
  taskForm.reset();
});

// Init
requestNotificationPermission();
tasks.forEach(task => scheduleReminder(task));
renderTasks();
