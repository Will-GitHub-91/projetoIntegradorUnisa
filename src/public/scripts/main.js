import { reorderTasks } from "./api/task.api.js";
import { taskView } from "./views/index.view.js";
import { peopleView } from "./views/index.view.js";
import { state } from "./api/task.state.js";
import { taskSortable } from "./utils/tasks.Sortable.js";
import { taskEvents } from "./events/task.events.js";
import { peopleEvents } from "./events/people.events.js";
import { workflowEvents } from "./events/workflow.events.js";
import { taskHandler } from "./handlers/task.handlers.js";
import { peopleHandler } from "./handlers/people.handler.js";
import { workflowHandler } from "./handlers/workflow.handler.js";
import { timeManager } from "./api/time.manager.js";

async function init() {
  const tasksList = document.getElementById("tasks-list");

  if (!tasksList) {
    throw new Error("Erro ao iniciar a aplicação");
  }

  try {
    state.init();

    if (state.isPeopleMode()) {
      peopleView.switchMode("people");
      await peopleHandler.init();
    } else if (state.isWorkflowMode()) {
      peopleView.switchMode("workflow");
      await workflowHandler.init();
    } else {
      peopleView.switchMode("tasks");
      taskHandler.init();

      await timeManager.checkAndResetDailyTasks();
      await timeManager.checkAndResetMonthlyTasks();
      await timeManager.refreshStats();

      taskView.updateTimePanel(timeManager.timeStats);

      taskSortable.init(tasksList, reorderTasks, taskView.updateVisualOrder);
      const isScheduled = state.currentSubCategory === "agendadas";
      taskSortable.setEnabled(!isScheduled);

      taskView.updateToggleVisibility(state.isCurrentSubcategoryRecurring(), state.showCompleted);
      taskView.renderScheduledFields(state.currentSubCategory);
      taskView.renderMonthlyFields(state.currentSubCategory);
      taskView.renderDeadlineFields(state.currentSubCategory);

      await taskHandler.refreshTasks(state.getEnabledStatus());
    }

    taskEvents.init();
    peopleEvents.init();
    workflowEvents.init();

    await taskHandler.refreshBadges();
  } catch (error) {
    console.error("Falha na inicialização do App:", error);
  }
}

init();
