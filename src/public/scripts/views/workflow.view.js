import { workflowFactory } from "./workflow.factory.js";
import { arrBtnAction } from "../views/task.config.view.js";

export const workflowViews = {
  renderList(workflows) {
    const listElement = document.getElementById("workflows-list");
    if (!listElement) return;

    listElement.innerHTML = "";

    if (!workflows || workflows.length === 0) {
      listElement.innerHTML = '<p class="empty-list-message">Nenhum processo ou fluxo cadastrado.</p>';
      return;
    }

    workflows.forEach((workflow) => {
      const li = workflowFactory.createWorkflowLine(workflow, arrBtnAction);

      if (workflow.selected_option) {
        li.dataset.selectedOption = workflow.selected_option;
      }

      listElement.appendChild(li);

      if (workflow.steps && workflow.steps.length > 0) {
        this.renderStepsRecursively(li, workflow.steps);
      }
    });
  },

  renderStepsRecursively(parentLi, steps) {
    const details = parentLi.querySelector("details");
    if (!details) return;

    let ul = details.querySelector("ul");
    if (!ul) {
      ul = document.createElement("ul");
      details.appendChild(ul);
    }

    const isParentQuestion = parentLi.classList.contains("workflow-question");
    const savedOption = parentLi.dataset.selectedOption;

    if (isParentQuestion && savedOption) {
      ul.classList.add("branch-chosen");
    }

    steps.forEach((step) => {
      const li = workflowFactory.createWorkflowLine(step, arrBtnAction);
      li.classList.add("step-item");

      if (step.type === "question" && step.selected_option) {
        li.dataset.selectedOption = step.selected_option;
      }

      if (isParentQuestion && savedOption && step.branch_value === savedOption) {
        li.classList.add("path-active");

        const branchDetails = li.querySelector("details");
        if (branchDetails) branchDetails.open = true;
      }

      const orderSpan = li.querySelector(".data-display-span");
      if (orderSpan) orderSpan.remove();

      ul.appendChild(li);

      if (step.steps && step.steps.length > 0) {
        this.renderStepsRecursively(li, step.steps);
      }
    });
  },

  prepareStepCreation(parentLi) {
    const details = parentLi.querySelector("details");
    const { ul, li } = this.createStepLine(details);

    ul.appendChild(li);
    details.open = true;

    const span = li.querySelector(".workflow-title-span");
    span.contentEditable = true;
    return span;
  },

  createStepLine(details) {
    let ul = details.querySelector("ul");
    if (!ul) {
      ul = document.createElement("ul");
      details.appendChild(ul);
    }

    const tempTask = { id: "", title: "", task_order: "0", type: "task" };
    const li = workflowFactory.createWorkflowLine(tempTask, arrBtnAction);
    li.classList.add("step-item");

    const orderSpan = li.querySelector(".data-display-span");

    if (orderSpan) orderSpan.remove();

    return { ul, li };
  },

  injectStepsDirectly(li, questionNode) {
    li.dataset.id = questionNode.id;

    if (questionNode.selected_option) {
      li.dataset.selectedOption = questionNode.selected_option;
    } else {
      delete li.dataset.selectedOption;
    }

    li.className = "workflow-item step-item workflow-question";

    const oldMain = li.querySelector(".workflow-main");
    if (oldMain) {
      const freshLine = workflowFactory.createWorkflowLine(questionNode, arrBtnAction);
      const newMain = freshLine.querySelector(".workflow-main");

      li.replaceChild(newMain, oldMain);
    }

    if (questionNode.steps && questionNode.steps.length > 0) {
      this.renderStepsRecursively(li, questionNode.steps);
    }

    const details = li.querySelector("details");
    if (details) details.open = true;
  },

  resetWorkflowVisualState(li) {
    const checkboxes = li.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach((checkbox) => {
      checkbox.checked = false;
    });

    li.classList.remove("workflow-done");
    const doneItems = li.querySelectorAll(".workflow-done");
    doneItems.forEach((item) => {
      item.classList.remove("workflow-done");
    });

    const chosenBranches = li.querySelectorAll(".branch-chosen");
    chosenBranches.forEach((ul) => {
      ul.classList.remove("branch-chosen");
    });

    const activePaths = li.querySelectorAll(".path-active");
    activePaths.forEach((item) => {
      item.classList.remove("path-active");
    });

    const questionDetails = li.querySelectorAll(".workflow-question > div > details");
    questionDetails.forEach((details) => {
      details.open = true;
    });

    const branchDetails = li.querySelectorAll(".workflow-branch > div > details");
    branchDetails.forEach((details) => {
      details.open = false;
    });
  },

  renderClonedWorkflow(clonedWorkflow, referenceLi) {
    const newLi = workflowFactory.createWorkflowLine(clonedWorkflow, arrBtnAction);

    if (clonedWorkflow.steps && clonedWorkflow.steps.length > 0) {
      this.renderStepsRecursively(newLi, clonedWorkflow.steps);
    }

    referenceLi.insertAdjacentElement("afterend", newLi);

    newLi.style.animation = "highlight-fade 1s ease-out";
  },

  removeWorkflowLine(li) {
    li.remove();
  },
};
