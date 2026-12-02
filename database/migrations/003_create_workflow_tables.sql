-- Migration 003: Estrutura para Gerador de Fluxos de Trabalho Dinâmicos

-- 1. Tabela para os Cabeçalhos dos Processos
CREATE TABLE IF NOT EXISTS workflows (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabela para os Nós/Passos do Fluxo (Estrutura em Árvore)
CREATE TABLE IF NOT EXISTS workflow_nodes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workflow_id INTEGER NOT NULL,
    parent_id INTEGER DEFAULT NULL,
    title TEXT NOT NULL,
    
    -- Tipo do nó para sabermos como renderizar:
    -- 'task'     : Uma tarefa normal (com checkbox)
    -- 'question' : Uma pergunta (termina com ?)
    -- 'branch'   : O contêiner de resposta ('Sim' ou 'Não') que guarda outras tarefas
    type TEXT CHECK(type IN ('task', 'question', 'branch')) NOT NULL DEFAULT 'task',
    
    -- Rótulo específico para quando for do tipo 'branch' ('Sim' ou 'Não')
    branch_value TEXT CHECK(branch_value IN ('Sim', 'Não', NULL)) DEFAULT NULL,
    
    -- Controle de ordem dos passos dentro do mesmo nível da árvore
    node_order INTEGER NOT NULL,
    
    -- Estados em tempo de execução (para quando o processo estiver ativo)
    -- status: 'pending' ou 'done' (para as tarefas comuns)
    -- selected_option: 'Sim' ou 'Não' (salva o que o usuário escolheu no select da pergunta)
    status TEXT CHECK(status IN ('pending', 'done')) DEFAULT 'pending',
    selected_option TEXT CHECK(selected_option IN ('Sim', 'Não', NULL)) DEFAULT NULL,

    FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES workflow_nodes(id) ON DELETE CASCADE
);

-- 3. Índices para garantir que as buscas de árvores recursivas continuem rápidas
CREATE INDEX IF NOT EXISTS idx_workflow_nodes_wf ON workflow_nodes(workflow_id);
CREATE INDEX IF NOT EXISTS idx_workflow_nodes_parent ON workflow_nodes(parent_id);