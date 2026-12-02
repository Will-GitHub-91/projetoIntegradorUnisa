import { db } from "../../../database/connection.js";

export class WorkflowRepository {
  create(workflowData) {
    const sql = `
      INSERT INTO workflows (title)
      VALUES (?)
    `;

    const stmt = db.prepare(sql);
    const result = stmt.run(workflowData.title);

    return result.lastInsertRowid;
  }

  findAll() {
    const sql = `SELECT * FROM workflows WHERE status = 'active' ORDER BY title DESC`;

    const stmt = db.prepare(sql);
    return stmt.all();
  }

  update(id, fields, isStep = false) {
    const keys = Object.keys(fields);
    const setClause = keys.map((k) => `${k} = ?`).join(", ");
    const params = Object.values(fields);

    const tableName = isStep ? "workflow_nodes" : "workflows";

    const sql = `UPDATE ${tableName} SET ${setClause} WHERE id = ?`;
    const stmt = db.prepare(sql);

    return stmt.run(...params, id).changes > 0;
  }

  updateStep(id, updates) {
    const keys = Object.keys(updates);
    const setClause = keys.map((key) => `${key} = ?`).join(", ");
    const sql = `UPDATE workflow_nodes SET ${setClause} WHERE id = ?`;

    const stmt = db.prepare(sql);
    const params = [...Object.values(updates), id];

    const result = stmt.run(...params);
    return result.changes > 0;
  }

  updateNodesStatusByWorkflowId(workflowId, status) {
    const sql = `UPDATE workflow_nodes SET status = ? WHERE workflow_id = ?`;
    const stmt = db.prepare(sql);
    const result = stmt.run(status, workflowId);
    return result.changes;
  }

  createStep(nodeData) {
    const sql = `
      INSERT INTO workflow_nodes (
        workflow_id, parent_id, title, type, branch_value, node_order, status, selected_option
      )
      VALUES (
        ?, ?, ?, ?, ?,
        (SELECT COALESCE(MAX(node_order), 0) + 1 
         FROM workflow_nodes 
         WHERE workflow_id = ? AND (parent_id = ? OR (? IS NULL AND parent_id IS NULL))),
        ?, ?
      )
    `;

    const stmt = db.prepare(sql);

    const result = stmt.run(
      nodeData.workflow_id,
      nodeData.parent_id,
      nodeData.title,
      nodeData.type,
      nodeData.branch_value,

      nodeData.workflow_id,
      nodeData.parent_id,
      nodeData.parent_id,

      nodeData.status,
      nodeData.selected_option,
    );

    return result.lastInsertRowid;
  }

  findNodesByWorkflowId(workflowId) {
    const sql = `
      SELECT id, workflow_id, parent_id, title, type, branch_value, node_order, status, selected_option
      FROM workflow_nodes
      WHERE workflow_id = ? AND status != 'canceled' -- Garante que ignoramos os deletados!
      ORDER BY parent_id ASC, node_order ASC
    `;
    const stmt = db.prepare(sql);
    return stmt.all(workflowId);
  }

  resetAllNodesByWorkflowId(workflowId) {
    const sql = `
      UPDATE workflow_nodes 
      SET status = 'pending', 
          selected_option = NULL 
      WHERE workflow_id = ? AND status != 'canceled'
    `;
    const stmt = db.prepare(sql);
    stmt.run(workflowId);
  }

  getWorkflowById(id) {
    return db.prepare(`SELECT * FROM workflows WHERE id = ?`).get(id);
  }

  insertWorkflow(workflow) {
    const stmt = db.prepare(`
      INSERT INTO workflows (title, status) 
      VALUES (?, ?)
    `);
    const info = stmt.run(workflow.title, workflow.status);
    return info.lastInsertRowid;
  }

  getNodesByWorkflowId(workflowId) {
    return db
      .prepare(
        `
        SELECT * FROM workflow_nodes 
        WHERE workflow_id = ? 
          AND status != 'canceled' 
        ORDER BY id ASC
      `,
      )
      .all(workflowId);
  }

  insertWorkflowNode(node) {
    const stmt = db.prepare(`
      INSERT INTO workflow_nodes (workflow_id, parent_id, title, type, status, selected_option, branch_value) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(
      node.workflow_id,
      node.parent_id,
      node.title,
      node.type,
      node.status,
      node.selected_option,
      node.branch_value,
    );
    return info.lastInsertRowid;
  }

  getWorkflowWithSteps(workflowId) {
    const workflow = this.getWorkflowById(workflowId);
    if (!workflow) return null;

    workflow.steps = this.getNodesByWorkflowId(workflowId);
    return workflow;
  }
}
