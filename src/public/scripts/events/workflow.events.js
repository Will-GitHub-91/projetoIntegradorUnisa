import { workflowHandler } from "../handlers/workflow.handler.js";

export const workflowEvents = {
  init() {
    this.setupGlobalEvents();
    this.setupFormEvents();
    this.setupListEvents();
  },

  setupGlobalEvents() {},

  setupFormEvents() {
    const btnNewWorkflow = document.getElementById("btn-new-workflow");
    if (btnNewWorkflow) {
      btnNewWorkflow.addEventListener("click", (e) => {
        e.preventDefault();
        workflowHandler.handleAddWorkflow();
      });
    }
  },

  setupListEvents() {
    const workflowList = document.getElementById("workflows-list");

    const EDITABLE_CLASSES = ["workflow-title-span"];

    workflowList.addEventListener("keydown", (e) => {
      const isEditable = EDITABLE_CLASSES.some((cls) => e.target.classList.contains(cls));

      if (isEditable && e.key === "Enter") {
        e.preventDefault();
        e.target.blur();
      }
    });

    workflowList.addEventListener("click", async (e) => {
      const liParent = e.target.closest(".workflow-item");
      if (!liParent) return;

      const isEditable = EDITABLE_CLASSES.some((cls) => e.target.classList.contains(cls));
      if (isEditable) {
        e.target.dataset.oldValue = e.target.textContent.trim();
        e.target.contentEditable = true;
        e.target.focus();
        return;
      }

      const btn = e.target.closest(".btn-action");
      const isCheckbox = e.target.type === "checkbox";

      if (btn) {
        await workflowHandler.handleWorkflowAction(btn, liParent);
      } else if (isCheckbox) {
        await workflowHandler.handleStatusChange(e.target, liParent);
      }
    });

    workflowList.addEventListener("focusout", async (e) => {
      const li = e.target.closest(".workflow-item");
      if (!li) return;

      const target = e.target;
      const isEditable = EDITABLE_CLASSES.some((cls) => target.classList.contains(cls));

      if (isEditable) {
        if (li.dataset.id) {
          await workflowHandler.handleFieldUpdate(target, li);
        } else {
          if (target.classList.contains("workflow-title-span")) {
            await workflowHandler.handleTitleUpdate(target, li);
          }
        }

        target.contentEditable = false;
      }
    });

    workflowList.addEventListener(
      "toggle",
      (e) => {
        if (e.target.tagName === "DETAILS") {
          workflowHandler.handleBranchToggle(e.target);
        }
      },
      true,
    );
  },
};
