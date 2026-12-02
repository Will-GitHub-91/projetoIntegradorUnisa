CREATE TABLE workflow_nodes_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workflow_id INTEGER NOT NULL,
    parent_id INTEGER,
    title TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'task' CHECK (type IN ('task', 'question', 'branch')),
    branch_value TEXT CHECK (branch_value IN ('Sim', 'Não')),
    node_order INTEGER DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'done', 'canceled')), -- Ajuste aqui!
    selected_option TEXT CHECK (selected_option IN ('Sim', 'Não')),
    FOREIGN KEY (workflow_id) REFERENCES workflows (id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES workflow_nodes_new (id) ON DELETE CASCADE
);

INSERT INTO workflow_nodes_new (
    id, workflow_id, parent_id, title, type, branch_value, node_order, status, selected_option
)
SELECT 
    id, workflow_id, parent_id, title, type, branch_value, node_order, status, selected_option
FROM workflow_nodes;

DROP TABLE workflow_nodes;

ALTER TABLE workflow_nodes_new RENAME TO workflow_nodes;