export class Task {
  constructor({
    id = null,
    category,
    subcategory,
    task_order = 0,
    title,
    parent_id = null,
    time_estimate = 0,
    extended_time = 0,
    scheduled_at = null,
    delegate_to = null,
    paused = 0,
    status = "pending",
    completed_at = null,
    created_at = null,
    day_of_month = null,
    next_due_date = null,
    task_deadline = null,
  }) {
    this.id = id ? Number(id) : null;
    this.category = String(category);
    this.subcategory = String(subcategory);
    this.task_order = Number(task_order);
    this.title = title.trim();

    this.parent_id =
      parent_id !== null && parent_id !== undefined && parent_id !== "" ? Number(parent_id) : null;

    this.time_estimate = Number(time_estimate) || 0;
    this.extended_time = Number(extended_time) || this.time_estimate * 1.5;

    this.scheduled_at = scheduled_at;
    this.delegate_to = delegate_to;
    this.paused = Number(paused);
    this.status = status;
    this.completed_at = completed_at;
    this.created_at = created_at;
    this.day_of_month =
      day_of_month !== null && day_of_month !== undefined && day_of_month !== "" ? Number(day_of_month) : null;
    this.next_due_date = next_due_date || null;
    this.task_deadline = task_deadline || null;
  }
}
