export function renderTasks(tasks, { document, list }) {
  list.replaceChildren();

  if (tasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "Nu există sarcini.";
    list.append(empty);
    return;
  }

  for (const task of tasks) {
    const item = document.createElement("li");
    item.className = task.completed ? "task completed" : "task";
    item.dataset.taskId = task.id;

    const toggle = document.createElement("input");
    toggle.type = "checkbox";
    toggle.checked = Boolean(task.completed);
    toggle.dataset.action = "toggle";

    const title = document.createElement("span");
    title.textContent = task.title;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.dataset.action = "delete";
    removeButton.textContent = "Șterge";

    item.append(toggle, title, removeButton);
    list.append(item);
  }
}

export function bindTaskEvents({ form, list, onAdd, onToggle, onDelete }) {
  const handleSubmit = (event) => {
    event.preventDefault?.();
    const title = form.elements?.title?.value?.trim();
    if (!title) return;
    onAdd(title);
    form.reset?.();
  };

  const handleClick = (event) => {
    const actionTarget = event.target?.closest?.("[data-action]");
    if (!actionTarget) return;
    const row = actionTarget.closest?.("[data-task-id]");
    if (!row) return;

    const taskId = row.dataset.taskId;
    if (actionTarget.dataset.action === "toggle") {
      onToggle(taskId);
    } else if (actionTarget.dataset.action === "delete") {
      onDelete(taskId);
    }
  };

  form.addEventListener("submit", handleSubmit);
  list.addEventListener("click", handleClick);

  return () => {
    form.removeEventListener("submit", handleSubmit);
    list.removeEventListener("click", handleClick);
  };
}
