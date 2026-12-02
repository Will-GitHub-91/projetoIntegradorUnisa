import { state } from "../api/task.state.js";
import { peopleView, workflowView } from "../views/index.view.js";
import { toast } from "../views/toast.view.js";
import { arrBtnAction } from "../views/task.config.view.js";
import { dom } from "../utils/ui.utils.js";
import { taskView } from "../views/index.view.js";
import { workflowFactory } from "../views/workflow.factory.js";

import {
  getWorkflows,
  saveWorkflow,
  updateStatus,
  saveWorkflowNode,
  updateStepStatus,
  resetWorkflowStatus,
  cloneWorkflow,
  updateWorkflowField,
} from "../api/workflow.api.js";

export const workflowHandler = {
  async init() {
    try {
      const workflows = await getWorkflows();
      this.refreshWorkflows(workflows);
    } catch (err) {
      console.error("Erro ao inicializar workflowHandler:", err);
    }
  },

  async handleNavigation(dataset) {
    const { category, subcategory } = dataset;
    state.updateLocation(category.toLowerCase(), subcategory.toLowerCase());
    peopleView.switchMode("workflow");
    await this.refreshWorkflows();
  },

  async refreshWorkflows() {
    taskView.updateListTitle();

    try {
      const workflows = await getWorkflows();

      workflowView.renderList(workflows);
    } catch (err) {
      toast.show("Erro ao atualizar fluxos", "error");
    }
  },

  async handleAddWorkflow() {
    const titleInput = document.getElementById("add-workflow-title");
    const title = titleInput ? titleInput.value.trim() : "";

    if (!title) {
      toast.show("Erro: Insira o título do fluxo", "error");
      return;
    }

    const workflowData = {
      category: state.currentCategory,
      subcategory: state.currentSubCategory,
      title: title,
    };

    try {
      const savedWorkflow = await saveWorkflow(workflowData);

      const li = workflowFactory.createWorkflowLine(savedWorkflow, arrBtnAction);
      const ul = document.getElementById("workflows-list");
      ul.appendChild(li);
    } catch (err) {
      toast.show(`Erro ao salvar fluxo: ${err.message}`, "error");
    }

    if (titleInput) titleInput.value = "";

    toast.show(`Processo '${title}' iniciado.`);
  },

  async handleWorkflowAction(btn, li) {
    const id = li.dataset.id;
    const workflowTitle = li.querySelector(".workflow-title-span")?.textContent || "Item";

    if (btn.classList.contains("btn-add-step")) {
      const workflowTitleSpan = workflowView.prepareStepCreation(li);
      workflowTitleSpan.focus();
      return;
    }

    if (btn.classList.contains("btn-reset-workflow")) {
      try {
        await resetWorkflowStatus(id);

        workflowView.resetWorkflowVisualState(li);

        toast.show(`Fluxo '${workflowTitle}' reiniciado com sucesso!`);
        return;
      } catch (err) {
        toast.show(`Erro ao reiniciar o fluxo: ${err.message}`, "error");
        return;
      }
    }

    if (btn.classList.contains("btn-clone-workflow")) {
      try {
        const clonedWorkflow = await cloneWorkflow(id);

        workflowView.renderClonedWorkflow(clonedWorkflow, li);

        toast.show(`Fluxo '${workflowTitle}' clonado com sucesso!`);
        return;
      } catch (err) {
        toast.show(`Erro ao clonar o fluxo: ${err.message}`, "error");
        return;
      }
    }

    if (btn.classList.contains("btn-remove-workflow")) {
      try {
        const isStep = li.classList.contains("step-item");

        if (isStep) {
          await updateStepStatus(id, "canceled");
          toast.show(`Etapa '${workflowTitle}' excluída com sucesso`);
        } else {
          await updateStatus(id, "canceled");
          toast.show(`Fluxo '${workflowTitle}' excluído com sucesso`);
        }

        workflowView.removeWorkflowLine(li);
        return;
      } catch (err) {
        toast.show("Erro ao excluir o item solicitado", "error");
        return;
      }
    }
  },

  async handleStatusChange(checkbox, li) {
    const id = li.dataset.id;
    const originalState = !checkbox.checked;
    const status = checkbox.checked ? "done" : "pending";

    const isStep = li.classList.contains("step-item");

    try {
      if (isStep) {
        await updateStepStatus(id, status);
      } else {
        await updateStatus(id, status);
      }
    } catch (err) {
      checkbox.checked = originalState;
      toast.show("Não foi possível salvar o status.", "error");
    }
  },

  async handleTitleUpdate(span, li) {
    if (span.contentEditable === "false" || span.contentEditable === false) return;

    const finalText = span.textContent.trim();

    if (finalText === "") {
      workflowView.removeWorkflowLine(li);
      return;
    }

    span.contentEditable = false;

    try {
      const closestParentLi = li.parentElement.closest(".step-item");
      const parentId = closestParentLi ? closestParentLi.dataset.id : null;

      let rootLi = li;
      while (rootLi.parentElement && rootLi.parentElement.id !== "workflows-list") {
        rootLi = rootLi.parentElement.closest(".workflow-item") || rootLi.parentElement;
      }
      const workflowId = rootLi.dataset.id;

      taskView.lockElement(span);

      const stepData = {
        workflow_id: workflowId,
        parent_id: parentId,
        title: finalText,
      };

      const savedNode = await saveWorkflowNode(stepData);

      if (savedNode.steps && savedNode.steps.length > 0) {
        workflowView.injectStepsDirectly(li, savedNode);
        toast.show("Árvore de decisão gerada!");
      } else {
        li.dataset.id = savedNode.id;
        toast.show("Etapa adicionada com sucesso.");
      }
    } catch (err) {
      span.contentEditable = true;
      toast.show(`Erro ao salvar etapa: ${err.message}`, "error");
      workflowView.removeWorkflowLine(li);
    }
  },

  handleBranchToggle(detailsElement) {
    const currentBranchLi = detailsElement.closest(".workflow-branch");
    if (!currentBranchLi) return;

    const mainBranchDetails =
      currentBranchLi.querySelector(".workflow-title") || currentBranchLi.querySelector("details");

    if (detailsElement !== mainBranchDetails) {
      return;
    }

    const parentUl = currentBranchLi.parentElement;
    if (!parentUl) return;

    const questionLi = parentUl.closest(".workflow-question");
    const questionId = questionLi ? questionLi.dataset.id : null;

    const optionValue =
      currentBranchLi.dataset.option || detailsElement.querySelector("summary")?.textContent.trim();

    if (detailsElement.open) {
      parentUl.classList.add("branch-chosen");

      parentUl.querySelectorAll(":scope > .workflow-branch").forEach((li) => {
        li.classList.remove("path-active");
      });
      currentBranchLi.classList.add("path-active");

      if (questionId && (optionValue === "Sim" || optionValue === "Não")) {
        updateWorkflowField(questionId, "selected_option", optionValue, true).catch((err) =>
          toast.show(`Erro ao salvar opção: ${err.message}`, "error"),
        );
      }
    } else {
      const branches = parentUl.querySelectorAll(":scope > .workflow-branch");
      let anyOpen = false;

      branches.forEach((branchLi) => {
        const det = branchLi.querySelector(".workflow-title") || branchLi.querySelector("details");
        if (det && det.open) anyOpen = true;
      });

      if (!anyOpen) {
        parentUl.classList.remove("branch-chosen");
        currentBranchLi.classList.remove("path-active");

        if (questionId) {
          updateWorkflowField(questionId, "selected_option", null, true).catch((err) =>
            toast.show(`Erro ao limpar opção: ${err.message}`, "error"),
          );
        }
      }
    }
  },

  async handleFieldUpdate(element, li) {
    const id = li.dataset.id;
    if (!id) return;

    const oldValue = element.dataset.oldValue;
    let field;
    let value = element.textContent.trim();

    const isStep = li.classList.contains("step-item");

    const revert = () => {
      element.textContent = oldValue;
      element.contentEditable = false;
      element.classList.remove("editing");
    };

    if (element.classList.contains("workflow-title-span")) {
      field = "title";
      if (value === "") return;
    }

    if (element.textContent.trim() === oldValue) {
      element.contentEditable = false;
      element.classList.remove("editing");
      return;
    }

    try {
      await updateWorkflowField(id, field, value, isStep);

      element.contentEditable = false;
      element.classList.remove("editing");
      delete element.dataset.oldValue;
      toast.show(`Fluxo/passo atualizado`);
    } catch (err) {
      toast.show(`Erro ao atualizar ${field}: ${err}`, "error");
      revert();
    }
  },
};
