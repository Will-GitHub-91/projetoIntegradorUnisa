import { peopleHandler } from "../handlers/people.handler.js";

export const peopleEvents = {
  init() {
    this.setupFormEvents();
    this.setupListEvents();
  },

  setupFormEvents() {
    const form = document.getElementById("form-add-person");
    if (form) {
      form.addEventListener("submit", (e) => peopleHandler.handleAddPerson(e));
    }
  },

  setupListEvents() {
    const list = document.getElementById("people-list");
    if (!list) return;

    list.addEventListener("click", async (e) => {
      const li = e.target.closest(".person-item");
      if (!li) return;

      const id = li.dataset.id;

      if (e.target.closest(".person-status-toggle")) {
        const isInactive = li.classList.contains("inactive");
        await peopleHandler.handleToggleStatus(id, !isInactive);
      }

      if (e.target.closest(".btn-delete-person")) {
        await peopleHandler.handleDelete(id);
      }

      const editable =
        e.target.classList.contains("editable-person-name") ||
        e.target.classList.contains("editable-person-position");

      if (editable) {
        e.target.contentEditable = true;
        e.target.focus();
      }
    });

    list.addEventListener("focusout", async (e) => {
      const li = e.target.closest(".person-item");
      if (!li) return;

      const id = li.dataset.id;
      const target = e.target;

      if (target.classList.contains("editable-person-name")) {
        await peopleHandler.handleInlineEdit(id, "name", target.textContent.trim());
        target.contentEditable = false;
      } else if (target.classList.contains("editable-person-position")) {
        await peopleHandler.handleInlineEdit(id, "position", target.textContent.trim());
        target.contentEditable = false;
      }
    });

    list.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.contentEditable === "true") {
        e.preventDefault();
        e.target.blur();
      }
    });
  },
};
