import { taskView } from "./index.view.js";

export const peopleViews = {
  renderList(people) {
    taskView.updateListTitle();

    const listElement = document.getElementById("people-list");
    listElement.innerHTML = "";

    if (people.length === 0) {
      listElement.innerHTML = '<p class="empty-list-message">Nenhum contato cadastrado.</p>';
      return;
    }

    people.forEach((person) => {
      const li = this._createPersonElement(person);
      listElement.appendChild(li);
    });
  },

  _createPersonElement(person) {
    const li = document.createElement("li");
    li.classList.add("person-item");
    li.dataset.id = person.id;
    if (!person.active) li.classList.add("inactive");

    li.innerHTML = `
      <div class="person-info">
        <span class="person-status-toggle" title="${person.active ? "Ativo" : "Inativo"}">
          <i class="fas ${person.active ? "fa-check-circle" : "fa-times-circle"}"></i>
        </span>
        <div class="person-details">
          <span class="editable-person-name ${person.active ? "" : "text-muted"}" contenteditable="false">${person.name}</span>
          <span class="editable-person-position" contenteditable="false">${person.position || "Sem cargo"}</span>
        </div>
      </div>
      <div class="person-meta">
        <span class="badge-context ${person.context}">${person.context === "work" ? "Trabalho" : "Pessoal"}</span>
        <div class="person-actions">
           <button class="btn-delete-person" title="Excluir"><i class="fas fa-trash"></i></button>
        </div>
      </div>
    `;

    return li;
  },

  switchMode(mode) {
    const taskContainer = document.getElementById("tasks-list");
    const peopleContainer = document.getElementById("people-list");
    const workflowContainer = document.getElementById("workflows-list");
    const taskForm = document.getElementById("task-form-wrapper");
    const peopleForm = document.getElementById("people-form-wrapper");
    const workflowForm = document.getElementById("workflow-form-wrapper");
    const panelTitle = document.getElementById("panel-title");
    const toggleCompletedBtn = document.getElementById("toggle-completed");

    if (mode === "people") {
      taskContainer.classList.add("hidden");
      workflowContainer.classList.add("hidden");
      taskForm.classList.add("hidden");
      workflowForm.classList.add("hidden");
      toggleCompletedBtn.classList.add("hidden");

      peopleContainer.classList.remove("hidden");
      peopleForm.classList.remove("hidden");
      panelTitle.textContent = "Adicionar Contato";
    } else if (mode === "workflow") {
      taskContainer.classList.add("hidden");
      peopleContainer.classList.add("hidden");
      taskForm.classList.add("hidden");
      peopleForm.classList.add("hidden");
      toggleCompletedBtn.classList.add("hidden");

      workflowContainer.classList.remove("hidden");
      workflowForm.classList.remove("hidden");
      panelTitle.textContent = "Adicionar fluxo";
    } else {
      peopleContainer.classList.add("hidden");
      workflowContainer.classList.add("hidden");
      peopleForm.classList.add("hidden");
      workflowForm.classList.add("hidden");

      taskContainer.classList.remove("hidden");
      taskForm.classList.remove("hidden");
      toggleCompletedBtn.classList.remove("hidden");
      panelTitle.textContent = "Adicionar tarefa";
    }
  },
};
