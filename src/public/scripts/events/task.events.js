import { taskHandler } from "../handlers/task.handlers.js";
import { dateUtils } from "../utils/date.utils.js";
import { peopleView } from "../views/index.view.js";
import { peopleHandler } from "../handlers/people.handler.js";
import { workflowHandler } from "../handlers/workflow.handler.js";
import { actionsMenuView } from "../views/actionsMenu.view.js";
import { delegateView } from "../views/delegateView.js";

export const taskEvents = {
  init() {
    this.setupGlobalEvents();
    this.setupListEvents();
    this.setupFormEvents();
  },

  setupGlobalEvents() {
    const nav = document.querySelector("nav");
    if (!nav) return;

    nav.addEventListener("click", (e) => {
      const link = e.target.closest(".link");
      if (!link) return;

      e.preventDefault();
      const { category, subcategory } = link.dataset;

      if (category === "gerenciamento") {
        if (subcategory === "pessoas") {
          peopleHandler.handleNavigation(link.dataset);
        } else if (subcategory === "fluxos") {
          workflowHandler.handleNavigation(link.dataset);
        }
      } else {
        peopleView.switchMode("tasks");
        taskHandler.handleNavigation(link.dataset);
      }
    });

    document.addEventListener("click", async (e) => {
      const btnActionMenu = e.target.closest("#actions-menu-dropdown .btn-action");
      if (btnActionMenu) {
        const menu = e.target.closest("#actions-menu-dropdown");
        const taskId = menu.dataset.taskId;
        const liParent = document.querySelector(`.task-item[data-id="${taskId}"]`);

        if (liParent) {
          await taskHandler.handleTaskAction(btnActionMenu, liParent);
          actionsMenuView.hide();
        }
        return;
      }

      if (e.target.id === "btn-confirm-delegate") {
        const popover = document.getElementById("popover-delegate");
        const taskId = popover.dataset.taskId;
        const personId = document.getElementById("delegate-person-select").value;
        const deadline = document.getElementById("delegate-deadline").value;

        if (!personId) {
          toast.show("Por favor, selecione uma pessoa.", "error");
          return;
        }

        await taskHandler.handleConfirmDelegation(taskId, personId, deadline);
        delegateView.hide();
        return;
      }

      if (e.target.id === "btn-cancel-delegate") {
        delegateView.hide();
        return;
      }
    });
  },

  setupFormEvents() {
    const addTaskSubmit = document.getElementById("confirm-add-task");
    if (!addTaskSubmit) return;

    addTaskSubmit.addEventListener("click", async (e) => {
      e.preventDefault();
      await taskHandler.handleAddTask();
    });
  },

  setupListEvents() {
    const tasksList = document.getElementById("tasks-list");

    const EDITABLE_CLASSES = [
      "task-title-span",
      "estimate-span",
      "editable-date",
      "editable-time",
      "editable-deadline",
    ];

    tasksList.addEventListener("keydown", (e) => {
      const isEditable = EDITABLE_CLASSES.some((cls) => e.target.classList.contains(cls));

      if (!isEditable) return;

      // Impede que o evento suba na árvore DOM até o <summary>
      e.stopPropagation();

      if (e.key === "Enter") {
        e.preventDefault();
        e.target.blur();
        return;
      }

      if (e.key === " " || e.key === "Spacebar") {
        e.preventDefault();

        document.execCommand("insertText", false, " ");
      }
    });

    tasksList.addEventListener("click", async (e) => {
      const liParent = e.target.closest(".task-item");
      if (!liParent) return;

      const isEditable = EDITABLE_CLASSES.some((cls) => e.target.classList.contains(cls));
      if (isEditable) {
        e.preventDefault();
        e.stopPropagation();

        if (e.target.contentEditable !== "true") {
          e.target.dataset.oldValue = e.target.textContent.trim();
          e.target.contentEditable = true;
          e.target.focus();

          const range = document.createRange();
          range.selectNodeContents(e.target);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          return;
        }

        return;
      }

      const btn = e.target.closest(".btn-action");
      const isCheckbox = e.target.type === "checkbox";

      if (btn) {
        await taskHandler.handleTaskAction(btn, liParent);
      } else if (isCheckbox) {
        await taskHandler.handleStatusChange(e.target, liParent);
      }
    });

    tasksList.addEventListener("contextmenu", async (e) => {
      const li = e.target.closest(".task-item");
      if (!li) return;

      e.preventDefault();

      await taskHandler.handlePriorityCycle(li);
    });

    tasksList.addEventListener("focusout", async (e) => {
      const li = e.target.closest(".task-item");
      if (!li) return;

      const target = e.target;
      const isEditable = EDITABLE_CLASSES.some((cls) => target.classList.contains(cls));

      if (isEditable) {
        if (li.dataset.id) {
          await taskHandler.handleFieldUpdate(target, li);
        } else {
          if (target.classList.contains("task-title-span")) {
            await taskHandler.handleTitleUpdate(target, li);
          } else if (target.classList.contains("estimate-span")) {
            await taskHandler.handleEstimateUpdate(target, li);
          }
        }

        target.contentEditable = false;
      }
    });

    tasksList.addEventListener("input", (e) => {
      const target = e.target;
      if (
        target.classList.contains("editable-date") ||
        target.classList.contains("editable-deadline") ||
        target.classList.contains("editable-time")
      ) {
        const isTime = target.classList.contains("editable-time");
        const masked = isTime ? dateUtils.maskTime(target.textContent) : dateUtils.maskDate(target.textContent);

        if (target.textContent !== masked) {
          target.textContent = masked;

          const selection = window.getSelection();
          const range = document.createRange();
          range.selectNodeContents(target);
          range.collapse(false);
          selection.removeAllRanges();
          selection.addRange(range);
        }
      }
    });

    const toggleIcon = document.getElementById("toggle-completed");

    if (toggleIcon) {
      toggleIcon.addEventListener("click", () => {
        taskHandler.handleToggleCompleted();
      });
    }
  },
};
