export class WorkflowNode {
  constructor({
    id = null,
    workflow_id,
    parent_id = null,
    title,
    type = "task",
    branch_value = null,
    node_order = 0,
    status = "pending",
    selected_option = null,
  }) {
    this.id = id ? Number(id) : null;
    this.workflow_id = Number(workflow_id);

    this.parent_id =
      parent_id !== null && parent_id !== undefined && parent_id !== "" ? Number(parent_id) : null;

    this.title = title ? String(title).trim() : "";

    // Validação estrita conforme os CHECKs do seu banco
    this.type = ["task", "question", "branch"].includes(type) ? type : "task";
    this.branch_value = ["Sim", "Não"].includes(branch_value) ? branch_value : null;

    this.node_order = Number(node_order) || 0;
    this.status = status === "done" ? "done" : "pending";
    this.selected_option = ["Sim", "Não"].includes(selected_option) ? selected_option : null;
  }
}
