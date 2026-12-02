import { state } from "../api/task.state.js";
import { taskView } from "../views/index.view.js";
import { arrBtnAction } from "../views/task.config.view.js";
import { actionsMenuView } from "../views/actionsMenu.view.js";
import { delegateView } from "../views/delegateView.js";
import { dom } from "../utils/ui.utils.js";
import { taskSortable } from "../utils/tasks.Sortable.js";
import { timeManager } from "../api/time.manager.js";
import { toast } from "../views/toast.view.js";
import { scheduleView } from "../views/schedule.view.js";
import { dateUtils } from "../utils/date.utils.js";
import {
  getTasks,
  saveTask,
  updateStatus,
  transferTask,
  getCounters,
  updateTaskField,
  delegateTask,
  updateTaskPrimaryStatus,
  toggleTaskPause,
} from "../api/task.api.js";

export const taskHandler = {
  init() {
    scheduleView.init(async (id, data, li) => {
      try {
        await transferTask(id, "agendadas", data);

        taskView.removeTaskLine(li);
        await this.refreshBadges();
        await this._updateTimeStats();
        toast.show("Tarefa agendada com sucesso!");
      } catch (err) {
        toast.show(`Erro ao agendar: ${err.message}`, "error");
      }
    });
  },

  async handleNavigation(dataset) {
    const { category, subcategory } = dataset;
    state.updateLocation(category.toLowerCase(), subcategory.toLowerCase());

    const isScheduled = subcategory.toLowerCase() === "agendadas";
    taskSortable.setEnabled(!isScheduled);

    taskView.updateToggleVisibility(state.isCurrentSubcategoryRecurring(), state.showCompleted);
    taskView.renderScheduledFields(subcategory.toLowerCase());
    taskView.renderMonthlyFields(subcategory.toLowerCase());
    taskView.renderDeadlineFields(subcategory.toLowerCase());

    await this.refreshTasks();
  },

  async refreshBadges() {
    try {
      const counters = await getCounters();
      taskView.updateNavBadges(counters);
    } catch (err) {
      console.error("Erro ao atualizar badges:", err);
    }
  },

  async _updateTimeStats() {
    await timeManager.refreshStats();
    taskView.updateTimePanel(timeManager.timeStats);
  },

  async refreshTasks(status = null) {
    taskView.updateListTitle();

    try {
      const filters = state.getQueryFilters();
      filters.status = status || state.getEnabledStatus();

      const tasks = await getTasks(filters);

      taskView.renderFullList(tasks);
      taskView.updateCategoryStatsBar(tasks);

      await timeManager.refreshStats();
      taskView.updateTimePanel(timeManager.timeStats);
    } catch (err) {
      console.error("Erro detalhado no refreshTasks:", err);
      toast.show("Erro ao atualizar tarefas", "error");
    }
  },

  async handleAddTask() {
    const formData = taskView.getFormData();

    if (!formData.title) {
      toast.show("Erro ao criar tarefa: é obrigatório inserir um título na nova tarefa", "error");
      return;
    }

    if (state.currentSubCategory === "agendadas") {
      if (!formData.scheduled_date || !formData.scheduled_time) {
        return;
      }
    }

    if (state.currentSubCategory === "mensais") {
      if (!formData.day_of_month || formData.day_of_month < 1 || formData.day_of_month > 31) {
        toast.show("Erro: Insira um dia válido do mês (1 a 31) para tarefas mensais.", "error");
        return;
      }
    }

    if (formData.task_deadline) {
      const today = new Date().toISOString().split("T")[0];
      if (formData.task_deadline < today) {
        toast.show("Atenção: A data limite selecionada já passou.", "error");
      }
    }

    const taskData = {
      category: state.currentCategory,
      subcategory: state.currentSubCategory,
      title: formData.title,
      time_estimate: formData.time,
      extended_time: formData.time * 1.5,
      task_deadline: formData.task_deadline || null,
      scheduled_date: formData.scheduled_date || null,
      scheduled_time: formData.scheduled_time || null,
      day_of_month: formData.day_of_month || null,
    };

    try {
      const savedTask = await saveTask(taskData);

      if (state.currentSubCategory === "agendadas") {
        await this.refreshTasks();
      } else {
        const li = taskView.createTaskLine(savedTask, arrBtnAction);
        dom.appendTask(li);
        this._updateTimeStats();
        this._updateCategoryStats();
      }

      taskView.clearTaskForm();
      taskView.updateAllCounters();
      taskView.updateVisualOrder();
      this.refreshBadges();
      toast.show(`Tarefa criada com sucesso`);
    } catch (err) {
      toast.show(`Erro ao salvar tarefa: ${err.message}`, "error");
    }
  },

  handleEnterKey(target) {
    target.blur();
  },

  async handleTaskAction(btn, li) {
    const id = li.dataset.id;
    const targetSubcategory = btn.dataset.target;
    const taskTitle = li.querySelector(".task-title-span")?.textContent || "Tarefa";
    const subcategory = state.currentSubCategory;

    if (btn.classList.contains("btn-deadline-task")) {
      taskView.ensureAndFocusDeadline(li);
      return;
    }

    if (btn.classList.contains("btn-schedule-task")) {
      scheduleView.show(btn, li);
      return;
    }

    if (targetSubcategory) {
      try {
        await transferTask(id, targetSubcategory);
        taskView.removeTaskLine(li);
        await this._updateTimeStats();
        this._updateCategoryStats();
        taskView.updateAllCounters();

        const destination = dom.removeUnderscore(targetSubcategory);
        await this.refreshBadges();
        toast.show(`Tarefa "${taskTitle}" movida para ${destination}`);

        return;
      } catch (err) {
        toast.show(`Erro ao transferir tarefa: ${err.message}`, "error");
        return;
      }
    }

    if (btn.classList.contains("btn-add-subtask")) {
      const subtaskTitleSpan = taskView.prepareSubtaskCreation(li);
      subtaskTitleSpan.focus();

      return;
    }

    if (btn.classList.contains("btn-actions-task")) {
      actionsMenuView.show(btn, id, subcategory);
      return;
    }

    if (btn.classList.contains("btn-delegate-task")) {
      delegateView.show(btn, id);
      return;
    }

    if (btn.classList.contains("btn-primary-task")) {
      try {
        const isCurrentPrimary = li.classList.contains("task-primary");
        const newValue = isCurrentPrimary ? 0 : 1;

        await updateTaskPrimaryStatus(id, newValue);

        const tasksList = document.getElementById("tasks-list");
        taskView.togglePrimaryTaskVisualState(li, tasksList, newValue);

        if (newValue === 1) {
          toast.show("Tarefa de Hércules definida com sucesso");
        } else {
          toast.show("Tarefa de Hércules removida.");
        }
        return;
      } catch (err) {
        toast.show(`Erro ao definir tarefa principal: ${err.message}`, "error");
        return;
      }
    }

    if (btn.classList.contains("btn-to-postpone-task")) {
      try {
        const response = await updateStatus(id, "postponed");
        const wasPostponed = li.classList.contains("task-postponed");

        if (wasPostponed) {
          li.classList.remove("task-postponed");
          toast.show(`Tarefa "${taskTitle}" voltou para a lista ativa!`);
        } else {
          if (!state.showCompleted) {
            taskView.removeTaskLine(li);
          } else {
            li.classList.add("task-postponed");
          }
          toast.show(`Tarefa "${taskTitle}" adiada com sucesso!`);
        }

        taskView.updateVisualOrder();
        this._updateTimeStats();
        this._updateCategoryStats();
        taskView.updateAllCounters();
        await this.refreshBadges();

        return;
      } catch (err) {
        toast.show(`Erro ao adiar tarefa: ${err.message}`, "error");
        return;
      }
    }

    if (btn.classList.contains("btn-to-pause-task")) {
      try {
        const isPaused = li.classList.contains("task-paused");
        const newPausedState = !isPaused;

        await toggleTaskPause(id, newPausedState);

        if (isPaused) {
          li.classList.remove("task-paused");
          toast.show(`Pausa removida da tarefa "${taskTitle}"!`);
        } else {
          if (!state.showCompleted) {
            taskView.removeTaskLine(li);
          } else {
            li.classList.add("task-paused");
          }
          toast.show(`Tarefa "${taskTitle}" pausada com sucesso!`);
        }

        taskView.updateVisualOrder();
        this._updateTimeStats();
        this._updateCategoryStats();
        taskView.updateAllCounters();
        await this.refreshBadges();

        return;
      } catch (err) {
        toast.show(`Erro ao alternar pausa da tarefa: ${err.message}`, "error");
        return;
      }
    }

    if (btn.classList.contains("btn-remove-task")) {
      try {
        await updateStatus(id, "canceled");
        taskView.removeTaskLine(li);
        taskView.updateVisualOrder();
        this._updateTimeStats();
        this._updateCategoryStats();
        taskView.updateAllCounters();
        await this.refreshBadges();
        toast.show(`Tarefa excluída com sucesso`);

        return;
      } catch (err) {
        toast.show("Erro ao excluir tarefa", "error");
        return;
      }
    }
  },

  async handleStatusChange(checkbox, li) {
    const id = li.dataset.id;
    const originalState = !checkbox.checked;
    const status = checkbox.checked ? "done" : "pending";

    try {
      await updateStatus(id, status);

      if (status === "done") {
        taskView.setCheckboxesInCascade(li, true);
      }

      this._updateTimeStats();
      this._updateCategoryStats();
      this.refreshBadges();
      taskView.updateAllCounters();
    } catch (err) {
      checkbox.checked = originalState;
      console.error("Erro ao atualizar status:", err.message);
    }
  },

  async handleTitleUpdate(span, li) {
    const finalText = span.textContent.trim();
    const id = li.dataset.id;

    if (finalText === "") {
      taskView.removeTaskLine(li);
      return;
    }

    taskView.lockElement(span);
    taskView.focusEstimate(li);
  },

  async handleEstimateUpdate(span, li) {
    const finalNumber = taskView.validateEstimate(span);
    const id = li.dataset.id;

    taskView.updateEstimateDisplay(li, finalNumber);
    taskView.lockElement(span);

    if (!id) {
      const title = taskView.getTitleText(li);
      const parentId = taskView.getParentId(li);

      const subtaskData = {
        title: title,
        parent_id: parentId,
        category: state.currentCategory,
        subcategory: state.currentSubCategory,
        time_estimate: finalNumber,
        extended_time: finalNumber * 1.5,
      };

      try {
        const saved = await saveTask(subtaskData);
        taskView.syncSavedTask(li, saved);
        taskView.updateAllCounters();
        this._updateTimeStats();
        this._updateCategoryStats();
        this.refreshBadges();
      } catch (err) {
        console.error("Erro ao salvar subtarefa completa:", err);
        taskView.removeTaskLine(li);
      }
    } else {
      await updateTaskField(id, finalNumber);
      taskView.updateAllCounters();
      this._updateTimeStats();
      this._updateCategoryStats();
      this.refreshBadges();
    }
  },

  async handleFieldUpdate(element, li) {
    const id = li.dataset.id;
    if (!id) return;

    const oldValue = element.dataset.oldValue;
    let field;
    let value = element.textContent.trim();

    const revert = () => {
      element.textContent = oldValue;
      element.contentEditable = false;
      element.classList.remove("editing");
    };

    if (element.classList.contains("task-title-span")) {
      field = "title";
      if (value === "") return;
    } else if (element.classList.contains("estimate-span")) {
      field = "time_estimate";
      value = parseInt(value) || 0;
    } else if (element.classList.contains("editable-date")) {
      field = "date";
      if (!dateUtils.isValidDate(value)) {
        toast.show("Formato de data inválido. Digite DD/MM/AAAA", "error");
        return revert();
      }
      value = dateUtils.toIsoFormat(value);
    } else if (element.classList.contains("editable-time")) {
      field = "time";
      if (!dateUtils.isValidTime(value)) {
        toast.show("Formato de hora inválido. Digite HH:MM", "error");
        return revert();
      }
    } else if (element.classList.contains("editable-deadline")) {
      field = "task_deadline";

      if (value === "") {
        value = null;
      } else {
        if (!dateUtils.isValidDate(value)) {
          toast.show("Formato de data inválido. Digite DD/MM/AAAA", "error");
          return revert();
        }
        value = dateUtils.toIsoFormat(value);
      }
    }

    if (element.textContent.trim() === oldValue) {
      element.contentEditable = false;
      element.classList.remove("editing");
      return;
    }

    try {
      await updateTaskField(id, field, value);

      element.contentEditable = false;
      element.classList.remove("editing");
      delete element.dataset.oldValue;

      if (field === "time_estimate") {
        const extendedSpan = li.querySelector(".extended-estimate-span");
        if (extendedSpan) {
          const newExtendedValue = value * 1.5;
          extendedSpan.textContent = newExtendedValue <= 100 ? newExtendedValue : Math.ceil(newExtendedValue);
        }
        this._updateCategoryStats();
      }

      if (field === "task_deadline") {
        taskView.updateTaskDeadlineBadges(li, value);
      }

      this._updateTimeStats();
      this.refreshBadges();
    } catch (err) {
      toast.show(`Erro ao atualizar ${field}: ${err}`, "error");
      revert();
    }
  },

  async handleToggleCompleted() {
    const isActive = state.toggleShowCompleted();

    taskView.updateToggleIcon(isActive);

    const statusFilter = state.getEnabledStatus();
    await this.refreshTasks(statusFilter);
  },

  async handleConfirmDelegation(taskId, personId, deadline) {
    try {
      if (!taskId || !personId) {
        throw new Error("Dados de delegação incompletos.");
      }

      const response = await delegateTask(taskId, {
        delegate_to: personId,
        delegate_deadline: deadline || null,
      });

      toast.show("Tarefa movida para 'delegadas'", "success");

      const li = document.querySelector(`.task-item[data-id="${taskId}"]`);
      if (li) taskView.removeTaskLine(li);

      await this.refreshTasks(state.getEnabledStatus());
      await this.refreshBadges();
    } catch (err) {
      toast.show(err.message || "Erro ao delegar tarefa", "error");
    }
  },

  async handlePriorityCycle(li) {
    const taskId = li.dataset.id;
    let currentPriority = parseInt(li.dataset.priority) || 0;

    const priorityMap = { 0: 3, 3: 2, 2: 1, 1: 4, 4: 5, 5: 6, 6: 0 };
    const priorityDescription = {
      3: "importante e urgente",
      2: "importante, mas não urgente",
      1: "urgente, mas não importante",
      4: "necessidade básica / sobrevivência",
      5: "relacionamento / conexão",
      6: "manutenção de ambiente",
      0: "neutra",
    };

    const nextPriority = priorityMap[currentPriority] ?? 0;

    try {
      await updateTaskField(taskId, "priority", nextPriority);

      li.dataset.priority = nextPriority;

      this._updatePriorityUI(li, nextPriority);

      toast.show(`Prioridade alterada para ${priorityDescription[nextPriority]}`);
    } catch (err) {
      toast.show("Erro ao atualizar prioridade", "error");
    }
  },

  _updatePriorityUI(li, priority) {
    li.classList.remove("priority-3", "priority-2", "priority-1", "priority-4", "priority-5", "priority-6");

    if (priority > 0) {
      li.classList.add(`priority-${priority}`);
    }
  },

  _updateCategoryStats() {
    const container = document.getElementById("tasks-list");
    if (!container) return;

    const mainTasks = container.querySelectorAll(":scope > li");
    const totalCount = mainTasks.length;

    if (totalCount === 0) {
      taskView.renderCategoryStatsValues(0, 0);
      return;
    }

    const allEstimateSpans = container.querySelectorAll(".estimate-span");
    let totalMinutes = 0;

    allEstimateSpans.forEach((span) => {
      const val = parseInt(span.textContent.trim(), 10) || 0;
      totalMinutes += val;
    });

    taskView.renderCategoryStatsValues(totalCount, totalMinutes);
  },
};
