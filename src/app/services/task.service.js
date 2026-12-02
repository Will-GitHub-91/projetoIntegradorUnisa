import { Task } from "../models/task.model.js";
import { DateHelpers } from "../helpers/date.helpers.js";

export class TaskService {
  constructor(taskRepository) {
    this.taskRepository = taskRepository;
  }

  create(data) {
    if (!data.title || data.title.trim() === "") {
      throw new Error("É obrigatório inserir um título para a tarefa");
    }

    const parentId = data.parent_id ? parseInt(data.parent_id) : null;
    data.parent_id = isNaN(parentId) ? null : parentId;

    const time = parseInt(data.time_estimate);
    data.time_estimate = isNaN(time) || time < 0 ? 0 : time;

    if (data.scheduled_date && data.scheduled_time) {
      data.scheduled_at = `${data.scheduled_date} ${data.scheduled_time}:00`;
    } else {
      data.scheduled_at = null;
    }

    if (data.task_deadline && typeof data.task_deadline === "string" && data.task_deadline.trim() !== "") {
      const cleanDate = data.task_deadline.trim().split(" ")[0].split("T")[0];
      data.task_deadline = `${cleanDate} 00:00:00`;
    } else {
      data.task_deadline = null;
    }

    const day = parseInt(data.day_of_month, 10);
    data.day_of_month = isNaN(day) || day < 1 || day > 31 ? null : day;

    if (data.subcategory === "mensais" && data.day_of_month) {
      const now = new Date();
      let targetDate = new Date(now.getFullYear(), now.getMonth(), data.day_of_month, 0, 0, 0);

      const todayZeroHours = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);

      if (targetDate < todayZeroHours) {
        targetDate.setMonth(targetDate.getMonth() + 1);
      }

      const year = targetDate.getFullYear();
      const month = String(targetDate.getMonth() + 1).padStart(2, "0");
      const dayStr = String(targetDate.getDate()).padStart(2, "0");

      data.next_due_date = `${year}-${month}-${dayStr} 00:00:00`;
    } else {
      data.next_due_date = null;
    }

    const newTask = new Task(data);

    let id;
    if (data.parent_id !== null) {
      id = this.taskRepository.createSubtask(newTask);
    } else {
      id = this.taskRepository.create(newTask);
    }

    return { ...newTask, id };
  }

  find(filters) {
    const cleanFilters = this.prepareFilters(filters);
    const { timezoneOffset, ...dbFilters } = cleanFilters;

    const dayIndex = DateHelpers.getDayOfWeekIndex(dbFilters.subcategory);

    if (dayIndex !== undefined) {
      this.handleWeeklySmartReset(dbFilters, dayIndex, timezoneOffset);
    } else if (dbFilters.subcategory === "diarias") {
      this.handleRecurringReset(dbFilters, 1, timezoneOffset);
    }

    return this.taskRepository.find(dbFilters);
  }

  handleRecurringReset(filters, daysThreshold, userOffset = 0) {
    if (filters.subcategory === "mensais") {
      return;
    }

    const isWeekend = [0, 6].includes(new Date().getDay());

    if (filters.category === "trabalho" && filters.subcategory === "diarias" && isWeekend) {
      return;
    }

    const completedTasks = this.taskRepository.find({
      category: filters.category,
      subcategory: filters.subcategory,
      status: "done",
      parent_id: null,
    });

    completedTasks.forEach((task) => {
      if (DateHelpers.isBeforeDays(task.completed_at, daysThreshold, userOffset)) {
        this.taskRepository.updateRecursive(
          task.id,
          {
            status: "pending",
            completed_at: null,
          },
          "done",
        );
      }
    });

    const postponedTasks = this.taskRepository.find({
      category: filters.category,
      subcategory: filters.subcategory,
      status: "postponed",
      parent_id: null,
    });

    postponedTasks.forEach((task) => {
      if (DateHelpers.isBeforeDays(task.postponed_at, daysThreshold, userOffset)) {
        this.taskRepository.updateRecursive(
          task.id,
          {
            status: "pending",
            completed_at: null,
            postponed_at: null,
          },
          "postponed",
        );
      }
    });
  }

  handleWeeklySmartReset(filters, dayIndex, userOffset) {
    if (filters.subcategory === "mensais") {
      return;
    }

    const startOfCycle = DateHelpers.getStartOfLastOccurrence(dayIndex, userOffset);

    const completedTasks = this.taskRepository.find({
      category: filters.category,
      subcategory: filters.subcategory,
      status: "done",
      parent_id: null,
    });

    completedTasks.forEach((task) => {
      if (DateHelpers.isExpired(task.completed_at, startOfCycle)) {
        this.taskRepository.updateRecursive(
          task.id,
          {
            status: "pending",
            completed_at: null,
          },
          "done",
        );
      }
    });

    const postponedTasks = this.taskRepository.find({
      category: filters.category,
      subcategory: filters.subcategory,
      status: "postponed",
      parent_id: null,
    });

    postponedTasks.forEach((task) => {
      if (DateHelpers.isExpired(task.postponed_at, startOfCycle)) {
        this.taskRepository.updateRecursive(
          task.id,
          {
            status: "pending",
            completed_at: null,
            postponed_at: null,
          },
          "postponed",
        );
      }
    });
  }

  resetMonthlyTasks() {
    return this.taskRepository.resetMonthlyTasksForNewMonth();
  }

  resetRecurringTasks(subcategories) {
    return this.taskRepository.resetStatusBySubcategories(subcategories);
  }

  updateStatus(id, status) {
    this.validateStatus(status);

    const currentTask = this.taskRepository.getTaskById(id);
    let targetStatus = status;

    if (status === "postponed" && currentTask && currentTask.status === "postponed") {
      targetStatus = "pending";
    }

    const updates = { status: targetStatus };

    if (targetStatus === "done") {
      const nowDb = DateHelpers.getCurrentDbDateTime();
      updates.completed_at = nowDb;
      updates.last_completed_at = nowDb;
      updates.postponed_at = null;

      return this.taskRepository.updateRecursive(id, updates, "pending");
    }

    if (targetStatus === "pending") {
      updates.completed_at = null;
      updates.postponed_at = null;

      if (currentTask && currentTask.subcategory === "mensais") {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const dayStr = String(currentTask.day_of_month || now.getDate()).padStart(2, "0");
        updates.next_due_date = `${year}-${month}-${dayStr} 00:00:00`;
      }

      const originStatus = currentTask && currentTask.status === "postponed" ? "postponed" : "done";
      return this.taskRepository.updateRecursive(id, updates, originStatus);
    }

    if (targetStatus === "canceled") {
      updates.completed_at = null;
      updates.postponed_at = null;
      updates.next_due_date = null;
      return this.taskRepository.updateRecursive(id, updates);
    }

    if (targetStatus === "postponed") {
      const now = DateHelpers.getCurrentDbDateTime();
      updates.completed_at = null;
      updates.postponed_at = now;

      return this.taskRepository.updateRecursive(id, updates);
    }

    return this.taskRepository.update(id, updates);
  }

  validateStatus(status) {
    const allowed = ["pending", "canceled", "done", "postponed"];
    if (!allowed.includes(status)) {
      throw new Error(`Invalid status: ${status}`);
    }
  }

  updateTaskField(id, field, value) {
    let fieldsToUpdate = {};

    if (field === "title") {
      fieldsToUpdate = { title: value };
    } else if (field === "priority") {
      fieldsToUpdate = { priority: parseInt(value) || 0 };
    } else if (field === "time_estimate") {
      const estimate = parseInt(value);
      fieldsToUpdate = {
        time_estimate: estimate,
        extended_time: Number((estimate * 1.5).toFixed(2)),
      };
    } else if (field === "task_deadline") {
      if (value && typeof value === "string" && value.trim() !== "") {
        const cleanDate = value.trim().split(" ")[0].split("T")[0];
        fieldsToUpdate = { task_deadline: `${cleanDate} 00:00:00` };
      } else {
        fieldsToUpdate = { task_deadline: null };
      }
    } else if (field === "date" || field === "time") {
      const tasks = this.taskRepository.find({ id: parseInt(id) });

      if (!tasks || tasks.length === 0) {
        throw new Error("Tarefa não encontrada");
      }

      const currentTask = tasks[0];

      let [currentDate, currentTime] = (currentTask.scheduled_at || " ").split(/[T ]/);

      currentDate = currentDate || "";
      currentTime = (currentTime || "").substring(0, 5);

      const newDate = field === "date" ? value : currentDate;
      const newTime = field === "time" ? value : currentTime;

      if (newDate && newTime) {
        fieldsToUpdate = { scheduled_at: `${newDate} ${newTime}:00` };
      } else {
        fieldsToUpdate = { scheduled_at: null };
      }
    } else {
      fieldsToUpdate = { [field]: value };
    }

    return this.taskRepository.update(id, fieldsToUpdate);
  }

  prepareFilters(filters) {
    const cleanFilters = {};
    const allowed = [
      "id",
      "category",
      "subcategory",
      "parent_id",
      "scheduled_at",
      "delegate_to",
      "paused",
      "status",
      "completed_at",
      "created_at",
      "timezoneOffset",
    ];

    Object.keys(filters).forEach((key) => {
      if (allowed.includes(key)) {
        if (filters[key] !== undefined) {
          cleanFilters[key] = filters[key];
        }
      }
    });

    return cleanFilters;
  }

  reorderTasks(ids) {
    if (!Array.isArray(ids) || ids.length === 0) {
      throw new Error("A list of IDs is required for reordering.");
    }

    return this.taskRepository.updateOrder(ids);
  }

  getDailyLoad(categoriesQuery) {
    const categories = categoriesQuery ? categoriesQuery.split(",") : null;
    return this.taskRepository.getDailyLoad(categories);
  }

  transferSubcategory(id, newSubcategory, scheduleData = null) {
    let scheduledAt = null;

    if (newSubcategory === "agendadas" && scheduleData) {
      const { date, time } = scheduleData;
      if (date && time) {
        scheduledAt = `${date} ${time}:00`;
      }
    }

    return this.taskRepository.transferSubcategory(id, newSubcategory, scheduledAt);
  }

  getCounters() {
    const rawCounters = this.taskRepository.getCounters();

    return rawCounters.reduce((acc, item) => {
      const { category: cat, subcategory: sub, total_count, urgent_count } = item;

      if (!acc[cat]) {
        acc[cat] = { total: 0, subs: {} };
      }

      acc[cat].subs[sub] = {
        count: total_count,
        isUrgent: urgent_count > 0,
      };

      acc[cat].total += total_count;

      return acc;
    }, {});
  }

  delegate(id, personId, deadline) {
    const taskId = parseInt(id);
    const delegateTo = parseInt(personId);

    if (isNaN(taskId) || isNaN(delegateTo)) {
      throw new Error("IDs de tarefa ou pessoa inválidos.");
    }

    const targetSubcategory = "delegadas";

    const formattedDeadline = deadline ? `${deadline} 23:59:59` : null;

    return this.taskRepository.delegateAndTransfer(taskId, delegateTo, formattedDeadline, targetSubcategory);
  }

  setPrimaryTask(taskId, targetValue = 1) {
    const id = Number(taskId);
    if (isNaN(id)) throw new Error("ID da tarefa inválido.");

    const targetTask = this.taskRepository.getTaskById(id);
    if (!targetTask) throw new Error("Tarefa não encontrada.");

    const { category, subcategory } = targetTask;

    if (!category || !subcategory) {
      throw new Error("A tarefa não possui uma categoria ou subcategoria válida.");
    }

    this.taskRepository.transaction(() => {
      if (targetValue === 1) {
        this.taskRepository.clearPrimaryStatus(category, subcategory);
      }

      this.taskRepository.update(id, { is_primary: targetValue });
    });

    return true;
  }

  togglePause(taskId, pausedValue) {
    const id = Number(taskId);
    if (isNaN(id)) throw new Error("ID da tarefa inválido.");

    const targetTask = this.taskRepository.getTaskById(id);
    if (!targetTask) throw new Error("Tarefa não encontrada.");

    const isPaused = Number(pausedValue) === 1 ? 1 : 0;

    this.taskRepository.update(id, { paused: isPaused });

    return true;
  }
}
