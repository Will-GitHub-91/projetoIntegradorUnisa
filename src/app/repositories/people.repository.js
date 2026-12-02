import { db } from "../../../database/connection.js";
import { People } from "../models/people.model.js";

export class PeopleRepository {
  findAll() {
    const sql = "SELECT * FROM people ORDER BY name ASC";
    const rows = db.prepare(sql).all();
    return rows.map((row) => new People(row));
  }

  findById(id) {
    const sql = "SELECT * FROM people WHERE id = ?";
    const row = db.prepare(sql).get(id);
    return row ? new People(row) : null;
  }

  findByContext(context) {
    const sql = "SELECT * FROM people WHERE context = ? AND active = 1 ORDER BY name ASC";
    const rows = db.prepare(sql).all(context);
    return rows.map((row) => new People(row));
  }

  create({ name, context, position, active = 1 }) {
    const sql = `
      INSERT INTO people (name, context, position, active)
      VALUES (?, ?, ?, ?)
    `;
    const info = db.prepare(sql).run(name, context, position, active);
    return info.lastInsertRowid;
  }

  update(id, fields) {
    const keys = Object.keys(fields);
    const values = Object.values(fields);
    const setClause = keys.map((key) => `${key} = ?`).join(", ");

    const sql = `UPDATE people SET ${setClause} WHERE id = ?`;
    return db.prepare(sql).run(...values, id);
  }

  updateField(id, field, value) {
    const sql = `UPDATE people SET ${field} = ? WHERE id = ?`;
    return db.prepare(sql).run(value, id);
  }

  delete(id) {
    const sql = "DELETE FROM people WHERE id = ?";
    return db.prepare(sql).run(id);
  }
}
