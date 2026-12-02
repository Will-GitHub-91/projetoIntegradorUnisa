import { arrBtnAction } from "./task.config.view.js";
import { state } from "../api/task.state.js";

export const workflowFactory = {
  createWorkflowLine(workflow, arrBtn) {
    const li = document.createElement("li");
    li.classList.add("workflow-item");
    li.dataset.id = workflow.id;

    if (workflow.type) {
      li.classList.add(`workflow-${workflow.type}`);
    }

    if (workflow.branch_value) {
      li.dataset.option = workflow.branch_value;
    }

    if (workflow.status === "done") li.classList.add("workflow-done");

    const workflowInfo = this.createWorkflowInfo(workflow);
    li.appendChild(workflowInfo);

    const workflowContent = this.createWorkflowContent(workflow, arrBtn);
    workflowInfo.appendChild(workflowContent);

    return li;
  },

  createWorkflowInfo(workflow) {
    const div = document.createElement("div");
    div.classList.add("workflow-main");

    // const spanWorkflowOrder = document.createElement("span");
    // spanWorkflowOrder.classList.add("data-display-span");
    // spanWorkflowOrder.textContent = workflow.workflow_order;
    // div.appendChild(spanWorkflowOrder);

    if (workflow.type === "task") {
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = `workflow-${workflow.id}`;
      checkbox.checked = workflow.status === "done";
      div.appendChild(checkbox);
    }

    if (workflow.type === "question") {
      div.classList.add("main-question-indicator");
    }

    return div;
  },

  createWorkflowContent(workflow, arrBtn) {
    const details = document.createElement("details");
    details.classList.add("workflow-title");

    if (workflow.selected_option) {
      details.open = true;
    }

    if (workflow.type === "question") {
      details.open = true;
    }

    const summary = document.createElement("summary");
    details.appendChild(summary);

    const workflowTitleContainer = document.createElement("div");
    workflowTitleContainer.classList.add("workflow-title-container");
    summary.appendChild(workflowTitleContainer);

    const spanWorkflowTitle = document.createElement("span");
    spanWorkflowTitle.classList.add("workflow-title-span");
    spanWorkflowTitle.textContent = workflow.title;
    workflowTitleContainer.appendChild(spanWorkflowTitle);

    if (workflow.type === "question") {
      spanWorkflowTitle.classList.add("wf-question-span");
    } else if (workflow.type === "branch") {
      spanWorkflowTitle.classList.add("wf-branch-span");
    } else if (workflow.type === "task") {
      spanWorkflowTitle.classList.add("wf-task-span");
    }

    const buttons = this.createActionButtons(arrBtn, state.currentSubCategory, workflow);
    summary.appendChild(buttons);

    return details;
  },

  createActionButtons(arrBtn, subcategory, workflow) {
    const divButtons = document.createElement("div");
    divButtons.classList.add("workflow-actions");

    arrBtn.forEach((obj) => {
      if (obj.hiddenIn && obj.hiddenIn.includes(subcategory)) {
        return;
      }

      if (obj.isExtra) return;

      if (obj.class === "reset-workflow" && workflow.type) return;

      if (obj.class === "clone-workflow" && workflow.type) return;

      if (obj.class === "remove-workflow" && workflow.type === "branch") return;

      if (obj.class === "add-step" && (workflow.type === "question" || workflow.type === "task")) return;

      const btn = document.createElement("button");
      btn.classList.add("btn-action", `btn-${obj.class}`);
      btn.title = obj.title;

      if (obj.target) {
        btn.dataset.target = obj.target;
      }

      const i = document.createElement("i");
      i.classList.add(`icon-${obj.class}`);
      i.textContent = obj.symbol;

      btn.appendChild(i);
      divButtons.appendChild(btn);
    });

    return divButtons;
  },
};
