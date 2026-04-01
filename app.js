const STORAGE_KEY = "todo-list";

const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const todoFooter = document.getElementById("todo-footer");
const todoCount = document.getElementById("todo-count");
const clearCompletedBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter-btn");

let todos = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let currentFilter = "all";

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function createTodoElement(todo) {
  const li = document.createElement("li");
  li.className = "todo-item" + (todo.completed ? " completed" : "");
  li.dataset.id = todo.id;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "todo-checkbox";
  checkbox.checked = todo.completed;
  checkbox.addEventListener("change", () => toggleTodo(todo.id));

  const text = document.createElement("span");
  text.className = "todo-text";
  text.textContent = todo.text;

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete-btn";
  deleteBtn.textContent = "×";
  deleteBtn.title = "删除";
  deleteBtn.addEventListener("click", () => removeTodo(todo.id));

  li.append(checkbox, text, deleteBtn);
  return li;
}

function getFilteredTodos() {
  if (currentFilter === "active") return todos.filter((t) => !t.completed);
  if (currentFilter === "completed") return todos.filter((t) => t.completed);
  return todos;
}

function render() {
  todoList.innerHTML = "";

  const filtered = getFilteredTodos();

  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML =
      '<div class="icon">📝</div><p>' +
      (todos.length === 0 ? "暂无任务，开始添加吧" : "该分类下没有任务") +
      "</p>";
    todoList.appendChild(empty);
  } else {
    filtered.forEach((todo) => todoList.appendChild(createTodoElement(todo)));
  }

  const activeCount = todos.filter((t) => !t.completed).length;
  todoCount.textContent = `${activeCount} 项待完成`;

  const hasCompleted = todos.some((t) => t.completed);
  clearCompletedBtn.style.display = hasCompleted ? "inline" : "none";

  todoFooter.classList.toggle("hidden", todos.length === 0);
}

function addTodo(text) {
  todos.unshift({
    id: Date.now().toString(),
    text: text.trim(),
    completed: false,
  });
  saveTodos();
  render();
}

function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    render();
  }
}

function removeTodo(id) {
  const el = todoList.querySelector(`[data-id="${id}"]`);
  if (el) {
    el.classList.add("removing");
    el.addEventListener("animationend", () => {
      todos = todos.filter((t) => t.id !== id);
      saveTodos();
      render();
    });
  }
}

function clearCompleted() {
  todos = todos.filter((t) => !t.completed);
  saveTodos();
  render();
}

function setFilter(filter) {
  currentFilter = filter;
  filterButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });
  render();
}

todoForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (text) {
    addTodo(text);
    todoInput.value = "";
    todoInput.focus();
  }
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => setFilter(btn.dataset.filter));
});

clearCompletedBtn.addEventListener("click", clearCompleted);

render();
