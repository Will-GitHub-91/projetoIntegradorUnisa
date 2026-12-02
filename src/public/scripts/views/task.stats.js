import { dom } from "../utils/ui.utils.js";
import { taskUtilsView } from "./task.utils.view.js";
import { dateUtils } from "../utils/date.utils.js";

export const taskStats = {
  calculateTaskTotalTimes(task) {
    let totalEstimate = Number(task.time_estimate) || 0;
    let totalExtended = Number(task.extended_time) || 0;

    if (task.children && task.children.length > 0) {
      task.children.forEach((child) => {
        const childTimes = this.calculateTaskTotalTimes(child);
        totalEstimate += childTimes.totalEstimate;
        totalExtended += childTimes.totalExtended;
      });
    }

    return { totalEstimate, totalExtended };
  },

  updateTaskCounter() {
    const totalTasksSpan = document.getElementById("total-tasks");
    const totalTasks = Array.from(document.querySelectorAll(".task-item")).filter(
      (task) => !task.classList.contains("subtask-item"),
    ).length;
    totalTasksSpan.textContent = totalTasks;
  },

  updateCompletedTaskCounter() {
    const tasksList = document.getElementById("tasks-list");
    const completedTasksSpan = document.getElementById("completed-tasks");
    const checkboxes = Array.from(tasksList.querySelectorAll('input[type="checkbox"]:checked'));
    const totalCompletedTasks = checkboxes.filter(
      (checkbox) => !checkbox.closest(".task-item").classList.contains("subtask-item"),
    ).length;
    completedTasksSpan.textContent = totalCompletedTasks;
  },

  updateAllCounters() {
    this.updateTaskCounter();
    this.updateCompletedTaskCounter();
  },

  updateVisualOrder() {
    const items = Array.from(document.querySelectorAll(".task-item")).filter(
      (task) => !task.classList.contains("subtask-item"),
    );

    items.forEach((li, index) => {
      const orderSpan = li.querySelector(".data-display-span");
      if (orderSpan) {
        orderSpan.textContent = index + 1;
      }
    });
  },

  updateTimePanel(stats) {
    dom.setValues({
      "total-estimate-time": taskUtilsView.format.duration(stats.totalEstimate),
      "total-extended-time": taskUtilsView.format.duration(stats.totalExtended),
      "start-time": taskUtilsView.format.time(stats.startTime),
      "end-time": taskUtilsView.format.time(stats.endTime),
      "available-minutes": taskUtilsView.format.duration(stats.availableMinutes),
      "efficiency-range": taskUtilsView.format.percent(stats.efficiency),
      "valid-minutes": taskUtilsView.format.duration(stats.validMinutes),
    });

    const contextSpan = document.getElementById("time-context");
    if (contextSpan) {
      const isWork = stats.currentMode === "work";
      contextSpan.innerHTML = isWork ? " 💼" : " 🏠";
      contextSpan.title = isWork ? "Modo Trabalho" : "Modo Pessoal";
      contextSpan.style.color = isWork ? "#3498db" : "#2ecc71";
    }

    const isOverloaded = stats.balance < 0;
    const elExt = document.getElementById("total-extended-time");
    const elValid = document.getElementById("valid-minutes");
    const elMessage = document.getElementById("time-message");

    if (elExt && elValid) {
      const classes = ["stat-positive", "stat-warning", "stat-critical", "stat-negative"];
      elExt.classList.remove(...classes);
      elValid.classList.remove(...classes);
      elMessage.classList.remove(...classes);

      const { totalExtended, totalEstimate, validMinutes, availableMinutes } = stats;
      let statusClass = "";
      let statusMessage = "";

      if (totalExtended <= validMinutes) {
        statusClass = "stat-positive";
        statusMessage = "Realize suas tarefas normalmente";
      } else if (totalEstimate <= validMinutes) {
        statusClass = "stat-warning";
        statusMessage = "Tente evitar ou minimizar os imprevistos";
      } else if (totalEstimate <= availableMinutes) {
        statusClass = "stat-critical";
        statusMessage = "Foco total nas tarefas e diga não a qualquer demanda nova";
      } else {
        statusClass = "stat-negative";
        statusMessage = "Reveja suas tarefas. Adie as pouco importantes";
      }

      elValid.classList.add(statusClass);
      elMessage.classList.add(statusClass);
      elMessage.textContent = statusMessage;
    }
  },

  updateCategoryStatsBar(tasks = []) {
    if (!Array.isArray(tasks) || tasks.length === 0) {
      this.renderCategoryStatsValues(0, 0);
      return;
    }

    const rootTasks = tasks.filter((t) => !t.parent_id);

    const totalCount = rootTasks.length;
    const totalMinutes = rootTasks.reduce((sum, task) => {
      const { totalEstimate } = this.calculateTaskTotalTimes(task);
      return sum + (totalEstimate || 0);
    }, 0);

    this.renderCategoryStatsValues(totalCount, totalMinutes);
  },

  renderCategoryStatsValues(totalCount, totalMinutes) {
    const statsBar = document.getElementById("category-stats-bar");
    const countEl = document.getElementById("cat-task-count");
    const timeEl = document.getElementById("cat-task-time");

    if (!statsBar || !countEl || !timeEl) return;

    if (totalCount === 0) {
      statsBar.classList.add("hidden");
      return;
    }

    countEl.textContent = totalCount;
    timeEl.textContent = dateUtils.formatTotalMinutes(totalMinutes);
    statsBar.classList.remove("hidden");
  },
};
