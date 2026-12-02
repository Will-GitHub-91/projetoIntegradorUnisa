import { dom } from "../utils/ui.utils.js";

export const taskForm = {
  renderScheduledFields(subcategory) {
    const scheduledElements = document.querySelectorAll(".scheduled-field");
    const isScheduled = subcategory === "agendadas";

    scheduledElements.forEach((el) => {
      if (isScheduled) {
        dom.show(el);
      } else {
        dom.hidden(el);
        if (el.tagName === "INPUT") dom.clearInputs(el);
      }
    });
  },

  renderMonthlyFields(subcategory) {
    const monthlyElements = document.querySelectorAll(".monthly-field");
    const isMonthly = subcategory === "mensais";

    monthlyElements.forEach((el) => {
      if (isMonthly) {
        dom.show(el);
      } else {
        dom.hidden(el);
        if (el.tagName === "INPUT") dom.clearInputs(el);
      }
    });
  },

  renderDeadlineFields(subcategory) {
    const deadlineElements = document.querySelectorAll(".deadline-field");

    const noDeadlineSubcategories = [
      "diarias",
      "domingo",
      "segunda",
      "terça",
      "quarta",
      "quinta",
      "sexta",
      "sabado",
      "mensais",
      "agendadas",
      "ideias",
    ];

    const shouldShowDeadline = !noDeadlineSubcategories.includes(subcategory);

    deadlineElements.forEach((el) => {
      if (shouldShowDeadline) {
        dom.show(el);
      } else {
        dom.hidden(el);
        if (el.tagName === "INPUT") dom.clearInputs(el);
      }
    });
  },

  getFormData() {
    return {
      title: document.getElementById("add-task-input").value,
      time: document.getElementById("add-estimate-input").value,
      task_deadline: document.getElementById("add-deadline-input")?.value || null,
      scheduled_date: document.getElementById("add-date-input").value,
      scheduled_time: document.getElementById("add-time-input").value,
      day_of_month: parseInt(document.getElementById("add-day-month-input")?.value, 10) || null,
    };
  },

  clearTaskForm() {
    const addTaskInp = document.getElementById("add-task-input");
    const addEstimateInp = document.getElementById("add-estimate-input");
    const addDeadlineInp = document.getElementById("add-deadline-input");
    const addDateInp = document.getElementById("add-date-input");
    const addTimeInp = document.getElementById("add-time-input");
    const addDayOfMonthInp = document.getElementById("add-day-month-input");
    dom.clearInputs(addTaskInp, addEstimateInp, addDeadlineInp, addDateInp, addTimeInp, addDayOfMonthInp);
  },
};
