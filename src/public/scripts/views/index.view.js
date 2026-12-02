import { taskFactory } from "./task.factory.js";
import { taskStats } from "./task.stats.js";
import { taskRenderer } from "./task.renderer.js";
import { taskForm } from "./task.form.js";
import { taskInteraction } from "./task.interaction.js";
import { taskUtilsView } from "./task.utils.view.js";
import { peopleViews } from "./people.view.js";
import { workflowViews } from "./workflow.view.js";

export const taskView = {
  ...taskFactory,
  ...taskStats,
  ...taskRenderer,
  ...taskForm,
  ...taskInteraction,
  ...taskUtilsView,
};

export const peopleView = {
  ...peopleViews,
};

export const workflowView = {
  ...workflowViews,
};
