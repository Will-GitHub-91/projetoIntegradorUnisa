import { db } from "../../../database/connection.js";

export class TaskRepository {
  create(taskData) {
    const sql = `
      INSERT INTO tasks (
        category,
        subcategory,
        task_order,
        title,
        time_estimate,
        extended_time,
        scheduled_at,
        day_of_month,
        next_due_date,
        task_deadline
      )
      VALUES (
        ?,
        ?,
        (SELECT COALESCE(MAX(task_order), 0) + 1 FROM tasks WHERE category = ? AND subcategory = ?),
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?
      )
    `;

    const stmt = db.prepare(sql);
    const result = stmt.run(
      taskData.category,
      taskData.subcategory,
      taskData.category,
      taskData.subcategory,
      taskData.title,
      taskData.time_estimate,
      taskData.extended_time,
      taskData.scheduled_at,
      taskData.day_of_month,
      taskData.next_due_date,
      taskData.task_deadline,
    );

    return result.lastInsertRowid;
  }

  getTaskById(id) {
    return db.prepare(`SELECT * FROM tasks WHERE id = ?`).get(id);
  }

  find(filters = {}) {
    let sql = `
      SELECT t.*, p.name as person_name 
      FROM tasks t
      LEFT JOIN people p ON t.delegate_to = p.id
      WHERE 1=1
    `;
    const params = [];

    const isMonthly = filters.subcategory === "mensais";

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        const tableKey = `t.${key}`;

        if (Array.isArray(value)) {
          const placeholders = value.map(() => "?").join(", ");
          sql += ` AND ${tableKey} IN (${placeholders})`;
          params.push(...value);
        } else {
          sql += ` AND ${tableKey} = ?`;
          params.push(value);
        }
      }
    });

    if (isMonthly) {
      const now = new Date();
      const lastDayOfCurrentMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
      const endOfMonthStr = lastDayOfCurrentMonth.toISOString().replace("T", " ").substring(0, 19);

      sql += ` AND NOT (t.status = 'done' AND DATE(t.next_due_date) > DATE(?))`;
      params.push(endOfMonthStr);
    }

    if (filters.subcategory === "agendadas") {
      sql += ` ORDER BY t.scheduled_at ASC, t.task_order ASC`;
    } else if (isMonthly) {
      sql += ` ORDER BY t.next_due_date ASC, t.task_order ASC`;
    } else if (filters.subcategory === "caixa_de_entrada") {
      sql += `ORDER BY t.task_deadline ASC NULLS LAST, t.task_order ASC`;
    } else {
      sql += ` ORDER BY t.task_order ASC`;
    }

    return db.prepare(sql).all(...params);
  }

  update(id, fields) {
    const keys = Object.keys(fields);
    const setClause = keys.map((k) => `${k} = ?`).join(", ");
    const params = Object.values(fields);

    const sql = `UPDATE tasks SET ${setClause} WHERE id = ?`;
    const stmt = db.prepare(sql);

    return stmt.run(...params, id).changes > 0;
  }

  updateOrder(ids) {
    const sql = "UPDATE tasks SET task_order = ? WHERE id = ?";
    const stmt = db.prepare(sql);

    const performUpdate = db.transaction((idList) => {
      idList.forEach((id, index) => {
        stmt.run(index + 1, id);
      });
    });

    performUpdate(ids);
  }

  createSubtask(taskData) {
    const sql = `
        INSERT INTO tasks (
          category, subcategory, task_order, title, 
          time_estimate, extended_time, parent_id
        )
        VALUES (
          ?, ?, 
          (SELECT COALESCE(MAX(task_order), 0) + 1 FROM tasks WHERE parent_id = ?), 
          ?, ?, ?, ?
        )
    `;

    const stmt = db.prepare(sql);
    const result = stmt.run(
      taskData.category,
      taskData.subcategory,
      taskData.parent_id,
      taskData.title,
      taskData.time_estimate,
      taskData.extended_time,
      taskData.parent_id,
    );

    return result.lastInsertRowid;
  }

  updateRecursive(id, updates, whereStatus = null) {
    const keys = Object.keys(updates);
    const setClause = keys.map((k) => `${k} = ?`).join(", ");
    const params = Object.values(updates);

    let statusFilter = whereStatus ? `AND status = ?` : "";

    statusFilter += ` AND (status != 'canceled' OR id = ?)`;

    const sql = `
      WITH RECURSIVE task_tree AS (
          SELECT id, status FROM tasks WHERE id = ?
          UNION ALL
          SELECT t.id, t.status FROM tasks t
          INNER JOIN task_tree tt ON t.parent_id = tt.id
      )
      UPDATE tasks 
      SET ${setClause}
      WHERE id IN (SELECT id FROM task_tree)
      ${statusFilter}
    `;

    const runParams = [id, ...params];
    if (whereStatus) runParams.push(whereStatus);
    runParams.push(id);

    const stmt = db.prepare(sql);
    return stmt.run(...runParams).changes;
  }

  resetStatusBySubcategories(subcategories) {
    const filteredSubcategories = subcategories.filter((sub) => sub !== "mensais");

    if (filteredSubcategories.length === 0) return { changes: 0 };

    const placeholders = filteredSubcategories.map(() => "?").join(",");
    const isWeekend = [0, 6].includes(new Date().getDay());

    const sql = `
      WITH RECURSIVE task_tree AS (
          SELECT id FROM tasks 
          WHERE subcategory IN (${placeholders})
          UNION ALL
          SELECT t.id FROM tasks t
          INNER JOIN task_tree tt ON t.parent_id = tt.id
      )
      UPDATE tasks 
      SET status = 'pending', completed_at = NULL, postponed_at = NULL
      WHERE id IN (SELECT id FROM task_tree) 
      AND status IN ('done', 'postponed')
      AND NOT (
        category = 'trabalho' 
        AND subcategory = 'diarias' 
        AND ${isWeekend ? 1 : 0} = 1
      )
    `;

    return db.prepare(sql).run(...filteredSubcategories);
  }

  resetMonthlyTasksForNewMonth() {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const sqlSelect = `
      SELECT id, day_of_month 
      FROM tasks 
      WHERE subcategory = 'mensais' 
        AND parent_id IS NULL 
        AND status IN ('done', 'postponed')
    `;
    const monthlyTasks = db.prepare(sqlSelect).all();

    let totalChanges = 0;

    const sqlGetChildren = `
      WITH RECURSIVE task_tree AS (
          SELECT id FROM tasks WHERE parent_id = ?
          UNION ALL
          SELECT t.id FROM tasks t INNER JOIN task_tree tt ON t.parent_id = tt.id
      )
      SELECT id FROM task_tree
    `;

    const sqlUpdateChild = `
      UPDATE tasks 
      SET status = 'pending', 
          completed_at = NULL, 
          postponed_at = NULL
      WHERE id = ?
    `;

    const sqlUpdateParent = `
      UPDATE tasks 
      SET status = 'pending', 
          completed_at = NULL, 
          postponed_at = NULL,
          next_due_date = ?
      WHERE id = ?
    `;

    const stmtGetChildren = db.prepare(sqlGetChildren);
    const stmtUpdateChild = db.prepare(sqlUpdateChild);
    const stmtUpdateParent = db.prepare(sqlUpdateParent);

    const executeTransaction = db.transaction(() => {
      monthlyTasks.forEach((task) => {
        if (task.day_of_month) {
          const targetDate = new Date(currentYear, currentMonth, task.day_of_month, 0, 0, 0);
          const nextDueDateStr = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, "0")}-${String(targetDate.getDate()).padStart(2, "0")} 00:00:00`;

          const resParent = stmtUpdateParent.run(nextDueDateStr, task.id);
          totalChanges += resParent.changes;

          const children = stmtGetChildren.all(task.id);
          children.forEach((child) => {
            const resChild = stmtUpdateChild.run(child.id);
            totalChanges += resChild.changes;
          });
        }
      });
    });

    executeTransaction();

    return totalChanges;
  }

  getDailyLoad(categories = null) {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    const localISODate = new Date(now - offset).toISOString().split("T")[0];

    const days = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sabado"];
    const dayOfWeek = days[now.getDay()];

    let categoryFilter = "";
    if (categories && categories.length > 0) {
      const placeholders = categories.map(() => "?").join(",");
      categoryFilter = `AND category IN (${placeholders})`;
    } else {
      categoryFilter = `AND category != 'trabalho'`;
    }

    const sql = `
      WITH RECURSIVE daily_tree AS (
          SELECT id, time_estimate, extended_time, status, category 
          FROM tasks
          WHERE (
              subcategory = 'diarias'
              OR subcategory = ?
              OR (subcategory = 'agendadas' AND DATE(scheduled_at) = ?)
              OR (subcategory = 'mensais' AND DATE(next_due_date) <= DATE(?))
              OR subcategory = 'executar_hoje'
          )
          AND parent_id IS NULL
          AND paused = 0
          ${categoryFilter}
          
          UNION ALL
          
          SELECT t.id, t.time_estimate, t.extended_time, t.status, t.category
          FROM tasks t
          INNER JOIN daily_tree dt ON t.parent_id = dt.id
          WHERE t.paused = 0
      )
      SELECT 
          SUM(time_estimate) as totalEstimate, 
          SUM(extended_time) as totalExtended
      FROM daily_tree
      WHERE status = 'pending';
    `;

    const args = [dayOfWeek, localISODate, localISODate];
    if (categories && categories.length > 0) {
      args.push(...categories);
    }

    return db.prepare(sql).get(...args) || { totalEstimate: 0, totalExtended: 0 };
  }

  transferSubcategory(id, newSubcategory, scheduledAt = null) {
    const updateParent = `
      UPDATE tasks 
      SET 
          subcategory = ?,
          scheduled_at = ?,
          parent_id = NULL,
          task_order = (
            SELECT COALESCE(MAX(task_order), 0) + 1 
            FROM tasks 
            WHERE subcategory = ? AND parent_id IS NULL
          ),
          delegate_to = CASE WHEN ? = 'delegadas' THEN delegate_to ELSE NULL END,
          delegate_deadline = CASE WHEN ? = 'delegadas' THEN delegate_deadline ELSE NULL END
      WHERE id = ?
    `;

    const updateChildren = `
      WITH RECURSIVE task_tree AS (
          SELECT id FROM tasks WHERE parent_id = ?
          UNION ALL
          SELECT t.id FROM tasks t INNER JOIN task_tree tt ON t.parent_id = tt.id
      )
      UPDATE tasks 
        SET 
            subcategory = ?,
            scheduled_at = NULL,
            delegate_to = NULL,
            delegate_deadline = NULL,
            status = CASE WHEN status NOT IN ('done', 'canceled') THEN 'pending' ELSE status END
        WHERE id IN (SELECT id FROM task_tree)
      `;

    const transaction = db.transaction((id, sub, date) => {
      const result = db.prepare(updateParent).run(sub, date, sub, sub, sub, id);

      db.prepare(updateChildren).run(id, sub);

      return result;
    });

    return transaction(id, newSubcategory, scheduledAt);
  }

  getCounters() {
    const sql = `
      SELECT 
          category, 
          subcategory, 
          COUNT(*) as total_count,
          SUM(CASE 
              WHEN subcategory = 'agendadas' 
              AND scheduled_at IS NOT NULL 
              AND date(scheduled_at) <= date('now', 'localtime') 
              THEN 1 

              WHEN subcategory = 'delegadas' 
                  AND delegate_deadline IS NOT NULL 
                  AND date(delegate_deadline) <= date('now', 'localtime') 
              THEN 1

              WHEN subcategory = 'mensais'
                  AND next_due_date IS NOT NULL
                  AND date(next_due_date) <= date('now', 'localtime')
              THEN 1
              
              ELSE 0 END) as urgent_count
      FROM tasks
      WHERE status = 'pending'
        AND parent_id IS NULL
        AND paused = 0
      GROUP BY category, subcategory
    `;
    return db.prepare(sql).all();
  }

  delegateAndTransfer(id, delegatedTo, deadline, newSubcategory) {
    const updateParent = `
    UPDATE tasks 
    SET 
      delegate_to = ?, 
      delegate_deadline = ?,
      subcategory = ?,
      scheduled_at = NULL
    WHERE id = ?
  `;

    const updateChildren = `
    WITH RECURSIVE task_tree AS (
        SELECT id FROM tasks WHERE parent_id = ?
        UNION ALL
        SELECT t.id FROM tasks t INNER JOIN task_tree tt ON t.parent_id = tt.id
    )
    UPDATE tasks SET subcategory = ? WHERE id IN (SELECT id FROM task_tree)
  `;

    const transaction = db.transaction((tId, pId, dLine, sub) => {
      const res = db.prepare(updateParent).run(pId, dLine, sub, tId);
      db.prepare(updateChildren).run(tId, sub);
      return res;
    });

    return transaction(id, delegatedTo, deadline, newSubcategory);
  }

  clearPrimaryStatus(category, subcategory) {
    const sql = `
      UPDATE tasks 
      SET is_primary = 0 
      WHERE category = ? 
        AND subcategory = ? 
        AND is_primary = 1
    `;
    return db.prepare(sql).run(category, subcategory).changes;
  }

  transaction(fn) {
    return db.transaction(fn)();
  }
}
