// Register service worker
navigator.serviceWorker.register("sw.js");

// Notification permission
if (Notification.permission !== "granted") {
  Notification.requestPermission();
}

// Load tasks
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Save tasks
const saveTasks = () => {
  localStorage.setItem("tasks", JSON.stringify(tasks));
};

// Add Task
const addTask = () => {
  const taskInput = document.getElementById("taskInput");
  const timeInput = document.getElementById("taskTime");
  const text = taskInput.value.trim();
  const time = timeInput.value;

  if (text && time) {
    tasks.push({
      text,
      completed: false,
      time,
      id: Date.now(),
      notified: false,
    });

    taskInput.value = "";
    timeInput.value = "";
    updateTasksList();
    updateStats();
    saveTasks();
  }
};

// Toggle Complete
const toggleTaskComplete = (index) => {
  tasks[index].completed = !tasks[index].completed;
  updateTasksList();
  updateStats();
  saveTasks();
};

// Delete Task
const deleteTask = (index) => {
  tasks.splice(index, 1);
  updateTasksList();
  updateStats();
  saveTasks();
};

// Edit Task
const editTask = (index) => {
  const taskInput = document.getElementById("taskInput");
  const timeInput = document.getElementById("taskTime");

  taskInput.value = tasks[index].text;
  timeInput.value = tasks[index].time;

  tasks.splice(index, 1);
  updateTasksList();
  updateStats();
  saveTasks();
};

// Update Stats
const updateStats = () => {
  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;

  const progress = totalTasks ? (completedTasks / totalTasks) * 100 : 0;
  document.getElementById("progress").style.width = `${progress}%`;
  document.getElementById("numbers").innerText = `${completedTasks}/${totalTasks}`;

  if (totalTasks && completedTasks === totalTasks) {
    blastconfetti();
  }
};

// Update Task List
const updateTasksList = () => {
  const taskList = document.getElementById("task-list");
  taskList.innerHTML = "";

  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div class="taskItem">
        <div class="task ${task.completed ? "completed" : ""}">
          <input type="checkbox" ${task.completed ? "checked" : ""} />
          <p>${task.text} - <small>${task.time}</small></p>
        </div>
        <div class="icon">
          <img src="image.png" onclick="editTask(${index})" />
          <img src="delete.png" onclick="deleteTask(${index})" />
        </div>
      </div>
    `;

    li.querySelector("input")
      .addEventListener("change", () => toggleTaskComplete(index));

    taskList.appendChild(li);
  });
};

// Confetti
const blastconfetti = () => {
  confetti({ particleCount: 200, spread: 90, origin: { y: 0.7 } });
};

// 🔔 Alarm check (ONLY NOTIFICATION)
setInterval(async () => {
  const now = new Date().toTimeString().slice(0, 5);

  for (let task of tasks) {
    if (!task.notified && task.time === now) {
      const reg = await navigator.serviceWorker.ready;
      reg.showNotification("⏰ Reminder!", {
        body: task.text,
        icon: "download (2).png",
        requireInteraction: true
      });

      task.notified = true;
      saveTasks();
    }
  }
}, 5000);

// Init
document.addEventListener("DOMContentLoaded", () => {
  updateTasksList();
  updateStats();
});

document.getElementById("newTask").addEventListener("click", (e) => {
  e.preventDefault();
  addTask();
});

window.editTask = editTask;
window.deleteTask = deleteTask;