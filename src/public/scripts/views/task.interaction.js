export const taskInteraction = {
  setCheckboxesInCascade(parentLi, isChecked) {
    const subCheckboxes = parentLi.querySelectorAll('input[type="checkbox"]');
    subCheckboxes.forEach((cb) => (cb.checked = isChecked));
  },

  togglePrimaryTaskVisualState(liParent, listContainer, newValue) {
    if (!listContainer || !liParent) return;

    const currentPrimaryTasks = listContainer.querySelectorAll(".task-primary");
    currentPrimaryTasks.forEach((li) => {
      li.classList.remove("task-primary");
    });

    if (newValue === 1) {
      liParent.classList.add("task-primary");
    }
  },

  focusEstimate(li) {
    const estSpan = li.querySelector(".estimate-span");
    if (estSpan) {
      const content = estSpan.textContent;
      estSpan.textContent = content === "0" ? "" : content;
      estSpan.contentEditable = true;
      estSpan.focus();
    }
  },

  lockElement(el) {
    el.contentEditable = false;
  },

  enableTaskEditing(li) {
    const span = li.querySelector(".task-title-span");
    this.editTaskFields(span);
  },

  editTaskFields(taskTitle) {
    taskTitle.contentEditable = true;
    taskTitle.focus();
  },

  ensureAndFocusDeadline(li) {
    const summary = li.querySelector("summary");
    if (!summary) return;

    let deadlineSpan = summary.querySelector(".editable-deadline");

    if (!deadlineSpan) {
      const today = new Date();
      const day = String(today.getDate()).padStart(2, "0");
      const month = String(today.getMonth() + 1).padStart(2, "0");
      const year = today.getFullYear();

      deadlineSpan = document.createElement("span");
      deadlineSpan.classList.add("editable-deadline", "task-deadline-span");
      deadlineSpan.dataset.id = li.dataset.id;
      deadlineSpan.textContent = `${day}/${month}/${year}`;
      deadlineSpan.title = "Prazo final da tarefa (clique para editar)";

      const titleContainer = summary.querySelector(".task-title-container");
      if (titleContainer) {
        summary.insertBefore(deadlineSpan, titleContainer);
      } else {
        summary.appendChild(deadlineSpan);
      }
    }

    deadlineSpan.dataset.oldValue = deadlineSpan.textContent.trim();
    deadlineSpan.contentEditable = true;
    deadlineSpan.focus();

    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(deadlineSpan);
    selection.removeAllRanges();
    selection.addRange(range);
  },
};
