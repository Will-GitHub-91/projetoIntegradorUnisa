import { arrBtnAction } from "./task.config.view.js";
import { state } from "../api/task.state.js";
import { dateUtils } from "../utils/date.utils.js";
import { taskView } from "./index.view.js";

export const taskFactory = {
  createTaskLine(task, arrBtn) {
    const li = document.createElement("li");
    li.classList.add("task-item");
    li.dataset.id = task.id;
    li.dataset.priority = task.priority || 0;

    if (task.status === "done") li.classList.add("task-done");

    if (task.status === "postponed") li.classList.add("task-postponed");

    if (task.paused === 1 || task.paused === true) {
      li.classList.add("task-paused");
    }

    if (task.priority > 0) {
      li.classList.add(`priority-${task.priority}`);
    }

    if (task.is_primary === 1) {
      li.classList.add("task-primary");
    }

    const taskInfo = this.createTaskInfo(task);
    li.appendChild(taskInfo);

    const taskContent = this.createTaskContent(task, arrBtn);
    taskInfo.appendChild(taskContent);

    return li;
  },

  createTaskInfo(task) {
    const div = document.createElement("div");
    div.classList.add("task-main");

    const spanTaskOrder = document.createElement("span");
    spanTaskOrder.classList.add("data-display-span");
    spanTaskOrder.textContent = task.task_order;
    div.appendChild(spanTaskOrder);

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = `task-${task.id}`;
    checkbox.checked = task.status === "done";
    div.appendChild(checkbox);

    return div;
  },

  createTaskContent(task, arrBtn) {
    const details = document.createElement("details");
    details.classList.add("task-title");

    const summary = document.createElement("summary");
    details.appendChild(summary);

    if (task.scheduled_at) {
      const [datePart, timePart] = task.scheduled_at.split(" ");
      const [year, month, day] = datePart.split("-");
      const [hour, minute] = timePart.split(":");

      const spanDate = document.createElement("span");
      spanDate.classList.add("editable-date");
      spanDate.dataset.id = task.id;
      spanDate.textContent = `${day}/${month}/${year}`;

      const spanTime = document.createElement("span");
      spanTime.classList.add("editable-time");
      spanTime.dataset.id = task.id;
      spanTime.textContent = `${hour}:${minute}`;

      summary.appendChild(spanDate);
      summary.appendChild(spanTime);
    }

    if (task.task_deadline) {
      const cleanDate = task.task_deadline.split(" ")[0].split("T")[0];
      const [year, month, day] = cleanDate.split("-");

      const spanDeadline = document.createElement("span");
      spanDeadline.classList.add("editable-deadline", "task-deadline-span");
      spanDeadline.dataset.id = task.id;
      spanDeadline.textContent = `${day}/${month}/${year}`;
      spanDeadline.title = "Prazo final da tarefa";
      summary.appendChild(spanDeadline);

      const { totalEstimate } = taskView.calculateTaskTotalTimes(task);

      if (totalEstimate > 0) {
        const diffDays = dateUtils.daysUntil(task.task_deadline);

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

        summary.appendChild(spanRhythm);
      }
    }

    if (state.currentSubCategory === "mensais" && task.day_of_month) {
      const spanMonthly = document.createElement("span");
      spanMonthly.classList.add("monthly-day-badge");
      spanMonthly.textContent = `Dia ${String(task.day_of_month).padStart(2, "0")}`;
      spanMonthly.title = `Tarefa programada para todo dia ${task.day_of_month}`;
      summary.appendChild(spanMonthly);
    }

    if (task.delegate_deadline) {
      const [datePart] = task.delegate_deadline.split(" ");
      const [year, month, day] = datePart.split("-");

      const spanDeadline = document.createElement("span");
      spanDeadline.classList.add("delegate-deadline-span");
      spanDeadline.textContent = `${day}/${month}/${year}`;
      spanDeadline.title = "Prazo de entrega da delegação";
      summary.appendChild(spanDeadline);

      const spanPerson = document.createElement("span");
      spanPerson.classList.add("delegate-person-name");
      spanPerson.textContent = task.person_name || `ID: ${task.delegate_to}`;
      spanPerson.title = "Responsável pela execução";
      summary.appendChild(spanPerson);
    }

    const taskTitleContainer = document.createElement("div");
    taskTitleContainer.classList.add("task-title-container");

    const { totalEstimate, totalExtended } = taskView.calculateTaskTotalTimes(task);
    const timeInfo = ` | Total estimado: ${totalEstimate} minutos | Total estendido: ${totalExtended} minutos`;

    if (
      (state.currentSubCategory === "caixa_de_entrada" ||
        state.currentSubCategory === "ideias" ||
        state.currentSubCategory === "executar_hoje") &&
      task.created_at
    ) {
      const days = dateUtils.daysSince(task.created_at);

      let baseTitle = "";

      if (days === 0) {
        baseTitle = "Adicionada hoje";
      } else if (days === 1) {
        baseTitle = "Adicionada há 1 dia";
      } else {
        baseTitle = `Adicionada há ${days} dias`;
      }

      taskTitleContainer.title = `${baseTitle}${timeInfo}`;
    }

    const resettableSub = [
      "diarias",
      "domingo",
      "segunda",
      "terça",
      "quarta",
      "quinta",
      "sexta",
      "sabado",
      "mensais",
    ];

    if (resettableSub.includes(state.currentSubCategory)) {
      const daysSinceLastCompletion = dateUtils.daysSince(task.last_completed_at);

      let baseTitle = "";

      if (task.last_completed_at === null) {
        baseTitle = "Última conclusão: --";
      } else if (daysSinceLastCompletion === 0) {
        baseTitle = "Última conclusão: hoje";
      } else if (daysSinceLastCompletion === 1) {
        baseTitle = "Última conclusão: ontem";
      } else {
        baseTitle = `Última conclusão há ${daysSinceLastCompletion} dias`;
      }

      taskTitleContainer.title = `${baseTitle}${timeInfo}`;
    }
    summary.appendChild(taskTitleContainer);

    const spanTaskTitle = document.createElement("span");
    spanTaskTitle.classList.add("task-title-span");
    spanTaskTitle.textContent = task.title;
    taskTitleContainer.appendChild(spanTaskTitle);

    const estimates = this.createEstimateBadges(task.time_estimate);
    summary.appendChild(estimates);

    const buttons = this.createActionButtons(arrBtn, state.currentSubCategory);
    summary.appendChild(buttons);

    return details;
  },

  createEstimateBadges(time) {
    const divEstimates = document.createElement("div");
    divEstimates.classList.add("task-estimates");

    for (let i = 0; i < 2; i++) {
      const span = document.createElement("span");
      span.classList.add("data-display-span", i === 0 ? "estimate-span" : "extended-estimate-span");

      const rawValue = i === 0 ? +time : +time + +time * 0.5;
      span.textContent = rawValue <= 100 ? rawValue : Math.ceil(rawValue);
      span.title = i === 0 ? "Estimativa de conclusão" : "Estimativa + 50%";

      divEstimates.appendChild(span);
    }

    return divEstimates;
  },

  createActionButtons(arrBtn, subcategory) {
    const divButtons = document.createElement("div");
    divButtons.classList.add("task-actions");

    arrBtn.forEach((obj) => {
      if (obj.hiddenIn && obj.hiddenIn.includes(subcategory)) {
        return;
      }

      if (obj.isExtra) return;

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

  prepareSubtaskCreation(parentLi) {
    const details = parentLi.querySelector("details");
    const { ul, li } = this.createSubTaskLine(details);

    ul.appendChild(li);
    details.open = true;

    const span = li.querySelector(".task-title-span");
    span.contentEditable = true;
    return span;
  },

  createSubTaskLine(details) {
    let ul = details.querySelector("ul");
    if (!ul) {
      ul = document.createElement("ul");
      details.appendChild(ul);
    }

    const tempTask = { id: "", title: "", task_order: "0", time_estimate: 0 };
    const li = this.createTaskLine(tempTask, arrBtnAction);
    li.classList.add("subtask-item");
    const orderSpan = li.querySelector(".data-display-span");
    orderSpan.remove();

    return { ul, li };
  },
};
