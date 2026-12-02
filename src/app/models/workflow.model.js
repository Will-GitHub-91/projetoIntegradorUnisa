export class Workflow {
  constructor({ id = null, title, created_at = null }) {
    this.id = id ? Number(id) : null;
    this.title = title ? String(title).trim() : "";
    this.created_at = created_at;
  }
}
