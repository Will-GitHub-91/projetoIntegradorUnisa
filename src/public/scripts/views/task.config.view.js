export const arrBtnAction = [];

function createBtnAction(title, className, symbol, { hiddenIn = [], target = "", isExtra = false } = {}) {
  const obj = {
    title: title,
    class: className,
    symbol: symbol,
    hiddenIn: hiddenIn,
    target: target,
    isExtra: isExtra,
  };

  arrBtnAction.push(obj);
}

createBtnAction("Adicionar sub-tarefa", "add-subtask", "\u2795", {
  hiddenIn: ["fluxos"],
});

createBtnAction("Adicionar novo passo", "add-step", "\u2795", {
  hiddenIn: [
    "caixa_de_entrada",
    "ideias",
    "executar_hoje",
    "diarias",
    "agendadas",
    "delegadas",
    "segunda",
    "terça",
    "quarta",
    "quinta",
    "sexta",
    "sabado",
    "domingo",
    "mensais",
    "compras",
    "interrupçoes",
  ],
});

createBtnAction("Transferir para 'executar hoje'", "transfer-to-today", "\u2194\u{FE0F}", {
  target: "executar_hoje",
  hiddenIn: [
    "executar_hoje",
    "diarias",
    "agendadas",
    "segunda",
    "terça",
    "quarta",
    "quinta",
    "sexta",
    "sabado",
    "domingo",
    "interrupçoes",
    "fluxos",
  ],
});

createBtnAction("Transferir para 'caixa de entrada'", "transfer-to-inbox", "\u{1F5C3}\u{FE0F}", {
  target: "caixa_de_entrada",
  hiddenIn: ["caixa_de_entrada", "compras", "interrupçoes", "fluxos"],
});

createBtnAction("Agendar tarefa", "schedule-task", "\u{1F4C5}\u{FE0F}", {
  target: "agendadas",
  hiddenIn: [
    "agendadas",
    "diarias",
    "segunda",
    "terça",
    "quarta",
    "quinta",
    "sexta",
    "sabado",
    "domingo",
    "interrupçoes",
    "fluxos",
  ],
});

createBtnAction("Ações", "actions-task", "\u{1F6E0}\u{FE0F}", {
  hiddenIn: ["fluxos"],
});

createBtnAction("Delegar tarefa", "delegate-task", "\u{1F91D}\u{FE0F}", {
  hiddenIn: [
    "diarias",
    "segunda",
    "terça",
    "quarta",
    "quinta",
    "sexta",
    "sabado",
    "domingo",
    "mensais",
    "fluxos",
  ],
  isExtra: true,
});

createBtnAction("Definir como Tarefa de Hércules", "primary-task", "\u26A1\u{FE0F}", {
  hiddenIn: [
    "diarias",
    "segunda",
    "terça",
    "quarta",
    "quinta",
    "sexta",
    "sabado",
    "domingo",
    "mensais",
    "fluxos",
  ],
  isExtra: true,
});

createBtnAction("Definir um prazo", "deadline-task", "\u23F3\u{FE0F}", {
  hiddenIn: [
    "diarias",
    "segunda",
    "terça",
    "quarta",
    "quinta",
    "sexta",
    "sabado",
    "domingo",
    "mensais",
    "agendadas",
    "ideias",
    "fluxos",
    "interrupçoes",
  ],
  isExtra: true,
});

createBtnAction("Adiar execução da tarefa", "to-postpone-task", "\u{1F51C}\u{FE0F}", {
  hiddenIn: ["caixa_de_entrada", "ideias", "executar_hoje", "compras", "fluxos"],
  isExtra: true,
});

createBtnAction("Pausar execução da tarefa", "to-pause-task", "\u{23EF}\u{FE0F}", {
  hiddenIn: ["caixa_de_entrada", "ideias", "executar_hoje", "compras", "fluxos"],
  isExtra: true,
});

createBtnAction("Reiniciar fluxo", "reset-workflow", "\u{1F504}\u{FE0F}", {
  hiddenIn: [
    "caixa_de_entrada",
    "ideias",
    "executar_hoje",
    "diarias",
    "agendadas",
    "delegadas",
    "segunda",
    "terça",
    "quarta",
    "quinta",
    "sexta",
    "sabado",
    "domingo",
    "mensais",
    "compras",
    "interrupçoes",
  ],
});

createBtnAction("Clonar fluxo", "clone-workflow", "\u{1F9EC}\u{FE0F}", {
  hiddenIn: [
    "caixa_de_entrada",
    "ideias",
    "executar_hoje",
    "diarias",
    "agendadas",
    "delegadas",
    "segunda",
    "terça",
    "quarta",
    "quinta",
    "sexta",
    "sabado",
    "domingo",
    "compras",
    "mensais",
    "interrupçoes",
  ],
});

createBtnAction("Excluir tarefa", "remove-task", "\u{1F5D1}\u{FE0F}", {
  hiddenIn: ["fluxos"],
});

createBtnAction("Excluir passo", "remove-workflow", "\u{1F5D1}\u{FE0F}", {
  hiddenIn: [
    "caixa_de_entrada",
    "ideias",
    "executar_hoje",
    "diarias",
    "agendadas",
    "delegadas",
    "segunda",
    "terça",
    "quarta",
    "quinta",
    "sexta",
    "sabado",
    "domingo",
    "mensais",
    "compras",
    "interrupçoes",
  ],
});
