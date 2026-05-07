const STORAGE_KEY = "taskflow.tasks";

// State
let tasks = loadTasks();
let currentFilter = "all";

// DOM
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const filterTabs = document.querySelectorAll(".tab");
const taskSummary = document.getElementById("taskSummary");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const emptyState = document.getElementById("emptyState");

function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    return savedTasks ? JSON.parse(savedTasks) : [];
  } catch (error) {
    console.error("Failed to load tasks:", error);
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Add Task
function addTask() {
  const text = taskInput.value.trim();

  if (text === "") {
    alert("Task cannot be empty");
    return;
  }

  const newTask = {
    id: Date.now(),
    text,
    completed: false,
  };

  tasks.push(newTask);
  taskInput.value = "";

  saveTasks();
  renderTasks();
}

// Toggle Task
function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task,
  );

  saveTasks();
  renderTasks();
}

// Delete Task
function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

function clearCompletedTasks() {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
}

// Filter Logic
function getFilteredTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }
  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }
  return tasks;
}

// Render Tasks (Core DOM Manipulation)
function renderTasks() {
  taskList.innerHTML = "";

  const filteredTasks = getFilteredTasks();
  const completedCount = tasks.filter((task) => task.completed).length;

  taskSummary.textContent = `${tasks.length} task${tasks.length === 1 ? "" : "s"} (${completedCount} completed)`;
  clearCompletedBtn.disabled = completedCount === 0;
  emptyState.classList.toggle("hidden", filteredTasks.length > 0);

  filteredTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className =
      "group flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-violet-400/30 hover:bg-white/[0.06]";

    const taskInfo = document.createElement("div");
    taskInfo.className = "flex min-w-0 items-center gap-4";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "checkbox";
    checkbox.checked = task.completed;

    const text = document.createElement("span");
    text.className = task.completed
      ? "truncate text-sm font-medium text-slate-500 line-through"
      : "truncate text-sm font-medium text-slate-100";
    text.textContent = task.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.className =
      "btn btn-sm rounded-xl border-0 bg-rose-500/15 px-4 text-rose-200 hover:bg-rose-500 hover:text-white";
    deleteBtn.textContent = "Remove";

    taskInfo.appendChild(checkbox);
    taskInfo.appendChild(text);
    li.appendChild(taskInfo);
    li.appendChild(deleteBtn);

    // Checkbox event
    checkbox.addEventListener("change", () => toggleTask(task.id));

    // Delete event
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    taskList.appendChild(li);
  });
}

// Filter Tabs
filterTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    // Remove active
    filterTabs.forEach((t) => t.classList.remove("tab-active"));

    // Add active
    tab.classList.add("tab-active");

    currentFilter = tab.dataset.filter;

    renderTasks();
  });
});

// Events
addBtn.addEventListener("click", addTask);
clearCompletedBtn.addEventListener("click", clearCompletedTasks);

taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    addTask();
  }
});

renderTasks();
