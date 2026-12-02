import { state } from "../api/task.state.js";
import { taskFactory } from "./task.factory.js";
import { taskStats } from "./task.stats.js";
import { dom } from "../utils/ui.utils.js";
import { arrBtnAction } from "./task.config.view.js";
import { dateUtils } from "../utils/date.utils.js";

export const taskRenderer = {
  renderFullList(tasks) {
    const ul = document.getElementById("tasks-list");
    dom.clearElements(ul);

    const taskMap = {};
    tasks.forEach((task) => {
      task.children = [];
      taskMap[task.id] = task;
    });

    const roots = [];
    tasks.forEach((task) => {
      if (task.parent_id && taskMap[task.parent_id]) {
        taskMap[task.parent_id].children.push(task);
      } else {
        roots.push(task);
      }
    });

    const renderTree = (taskList, container) => {
      taskList.forEach((task) => {
        const li = taskFactory.createTaskLine(task, arrBtnAction);

        if (task.parent_id) {
          li.classList.add("subtask-item");

          const orderSpan = li.querySelector(".data-display-span");
          if (orderSpan) {
            orderSpan.remove();
          }
        }

        container.appendChild(li);

        if (task.children.length > 0) {
          const details = li.querySelector("details");
          let subUl = details.querySelector("ul");
          if (!subUl) {
            subUl = document.createElement("ul");
            details.appendChild(subUl);
          }
          renderTree(task.children, subUl);
          details.open = false;
        }
      });
    };

    renderTree(roots, ul);

    taskStats.updateVisualOrder();
    taskStats.updateAllCounters();
  },

  updateListTitle() {
    const titleCategory = document.getElementById("title-category");
    const titleSubCategory = document.getElementById("title-subcategory");
    const { currentCategory, currentSubCategory } = state;
    titleCategory.textContent = dom.removeUnderscore(currentCategory);
    titleSubCategory.textContent = dom.removeUnderscore(currentSubCategory);
  },

  renderListHeader(isRecurring) {
    const toggleBtn = document.getElementById("toggle-completed");
    if (!toggleBtn) return;

    toggleBtn.style.display = isRecurring ? "flex" : "none";
  },

  updateNavBadges(counters) {
    const daysOfWeek = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sabado"];
    const todayName = daysOfWeek[new Date().getDay()];

    document.querySelectorAll(".badge").forEach((badge) => {
      badge.classList.add("hidden");
      badge.classList.remove("badge-today");
      badge.textContent = "0";
    });

    Object.entries(counters).forEach(([cat, data]) => {
      const catBadge = document.getElementById(`badge-${cat}`);

      let catHasTasksForToday = false;

      Object.entries(data.subs).forEach(([sub, subData]) => {
        const subBadge = document.getElementById(`badge-${cat}-${sub}`);

        if (subBadge && subData.count > 0) {
          subBadge.textContent = subData.count;
          subBadge.classList.remove("hidden");

          const isDiarias = sub === "diarias";
          const isExecutarHoje = sub === "executar_hoje";
          const isDiaDaSemanaAtual = sub === todayName;
          const isAgendadaParaHoje = sub === "agendadas" && subData.isUrgent;
          const isDeadlineToday = sub === "delegadas" && subData.isUrgent;

          const isMensalParaHoje = sub === "mensais" && subData.isUrgent;

          if (
            isDiarias ||
            isExecutarHoje ||
            isDiaDaSemanaAtual ||
            isAgendadaParaHoje ||
            isDeadlineToday ||
            isMensalParaHoje
          ) {
            subBadge.classList.add("badge-today");

            catHasTasksForToday = true;
          }
        }
      });

      if (catBadge && data.total > 0) {
        catBadge.textContent = data.total;
        catBadge.classList.remove("hidden");

        if (catHasTasksForToday) {
          catBadge.classList.add("badge-today");
        }
      }
    });
  },

  updateTaskDeadlineBadges(li, newDeadlineIso) {
    const summary = li.querySelector(":scope > summary") || li.querySelector("summary");
    if (!summary) return;

    const oldDeadline = summary.querySelector(".editable-deadline");
    const oldRhythm = summary.querySelector(".task-rhythm-badge");

    if (oldDeadline) oldDeadline.remove();
    if (oldRhythm) oldRhythm.remove();

    if (!newDeadlineIso) return;

    const cleanDate = newDeadlineIso.split(" ")[0].split("T")[0];
    const [year, month, day] = cleanDate.split("-");

    const spanDeadline = document.createElement("span");
    spanDeadline.classList.add("editable-deadline", "task-deadline-span");
    spanDeadline.dataset.id = li.dataset.id;
    spanDeadline.textContent = `${day}/${month}/${year}`;
    spanDeadline.title = "Prazo final da tarefa";

    const titleContainer = summary.querySelector(".task-title-container");
    if (titleContainer) {
      summary.insertBefore(spanDeadline, titleContainer);
    } else {
      summary.appendChild(spanDeadline);
    }

    let totalEstimate = 0;

    const mainEstimateSpan = summary.querySelector(".estimate-span");
    if (mainEstimateSpan) {
      totalEstimate += parseInt(mainEstimateSpan.textContent.trim(), 10) || 0;
    }

    const subtaskEstimates = li.querySelectorAll(".subtasks-list .estimate-span, .subtask-item .estimate-span");
    subtaskEstimates.forEach((span) => {
      totalEstimate += parseInt(span.textContent.trim(), 10) || 0;
    });

    if (totalEstimate > 0) {
      const diffDays = dateUtils.daysUntil(newDeadlineIso);
      const spanRhythm = document.createElement("span");
      spanRhythm.classList.add("task-rhythm-badge");

      if (diffDays > 0) {
        const totalDaysAvailable = diffDays + 1;
        const minPerDay = Math.ceil(totalEstimate / totalDaysAvailable);
        spanRhythm.textContent = `${minPerDay} m/d`;
        spanRhythm.title = `Meta diária para concluir ${totalEstimate} min em ${totalDaysAvailable} dia(s)`;
      } else if (diffDays === 0) {
        spanRhythm.textContent = `${totalEstimate} min hoje`;
        spanRhythm.title = `O prazo vence HOJE! Tempo total restante: ${totalEstimate} min`;
      } else {
        spanRhythm.classList.add("expired");
        spanRhythm.textContent = `Atrasada`;
        spanRhythm.title = `Prazo final expirou há ${Math.abs(diffDays)} dia(s)`;
      }

      if (spanDeadline.nextSibling) {
        summary.insertBefore(spanRhythm, spanDeadline.nextSibling);
      } else {
        summary.appendChild(spanRhythm);
      }
    }
  },

  updateToggleIcon(isActive) {
    const btn = document.getElementById("toggle-completed");
    if (!btn) return;

    const icon = btn.querySelector("i");
    btn.title = isActive ? "Ocultar tarefas concluídas" : "Mostrar tarefas concluídas";

    if (icon) {
      icon.classList.toggle("fa-eye", isActive);
      icon.classList.toggle("fa-eye-slash", !isActive);
    }
    btn.classList.toggle("active", isActive);
  },

  updateToggleVisibility(isRecurring, showCompleted) {
    this.renderListHeader(isRecurring);

    if (!isRecurring) {
      this.updateToggleIcon(false);
    } else {
      this.updateToggleIcon(showCompleted);
    }
  },
};
