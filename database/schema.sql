CREATE TABLE IF NOT EXISTS tasks (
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
    -- delegate_deadline DATETIME DEFAULT NULL,
    paused INTEGER DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending',
    completed_at DATETIME DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES tasks (id) ON DELETE CASCADE
    FOREIGN KEY (delegate_to) REFERENCES people (id) ON DELETE SET NULL
);