CREATE TABLE IF NOT EXISTS people (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    context TEXT NOT NULL DEFAULT 'personal',
    position TEXT DEFAULT NULL,
    active INTEGER DEFAULT 1
);

ALTER TABLE tasks ADD COLUMN delegate_deadline DATETIME DEFAULT NULL;

PRAGMA foreign_keys=OFF;

ALTER TABLE tasks RENAME TO tasks_old;

CREATE TABLE tasks (
    id INTEGER PRIMARY KEY,
    category TEXT NOT NULL,
    subcategory TEXT NOT NULL,
    task_order INTEGER NOT NULL,
    title TEXT NOT NULL,
    parent_id INTEGER DEFAULT NULL,
    time_estimate INTEGER NOT NULL,
    extended_time INTEGER NOT NULL,
    scheduled_at DATETIME DEFAULT NULL,
    delegate_to INTEGER DEFAULT NULL,
    delegate_deadline DATETIME DEFAULT NULL,
    paused INTEGER DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending',
    completed_at DATETIME DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES tasks (id) ON DELETE CASCADE,
    FOREIGN KEY (delegate_to) REFERENCES people (id) ON DELETE SET NULL
);

INSERT INTO tasks (id, category, subcategory, task_order, title, parent_id, time_estimate, extended_time, scheduled_at, paused, status, completed_at, created_at)
SELECT id, category, subcategory, task_order, title, parent_id, time_estimate, extended_time, scheduled_at, paused, status, completed_at, created_at
FROM tasks_old;

DROP TABLE tasks_old;

PRAGMA foreign_keys=ON;