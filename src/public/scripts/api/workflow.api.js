const API_URL = "/workflows";

export async function getWorkflows() {
  const response = await fetch(API_URL);
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Erro ao buscar fluxos de trabalho");
  }
  return response.json();
}

export async function saveWorkflow(workflowData) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(workflowData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Erro ao criar novo fluxo");
  }
  return response.json();
}

export async function saveWorkflowNode(stepData) {
  const response = await fetch("/workflows/steps", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(stepData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Erro ao criar nova etapa no fluxo");
  }

  return response.json();
}

export async function updateStatus(id, status) {
  try {
    const response = await fetch(`${API_URL}/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Error updating status");
    }

    return data;
  } catch (err) {
    console.error("Request Error:", err.message);
    throw err;
  }
}

export async function updateStepStatus(id, status) {
  const response = await fetch(`/workflows/steps/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || "Erro ao atualizar status da etapa");
  }
  return response.json();
}

export async function resetWorkflowStatus(workflowId) {
  const response = await fetch(`/workflows/${workflowId}/reset`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Erro ao reiniciar o fluxo no servidor");
  }

  return response.json();
}

export async function cloneWorkflow(workflowId) {
  const response = await fetch(`/workflows/${workflowId}/clone`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Erro ao clonar o fluxo no servidor");
  }

  return response.json();
}

export async function updateWorkflowField(id, field, value, isStep = false) {
  const response = await fetch(`/workflows/${id}/field`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ field, value, isStep }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Erro do Servidor (HTML):", errorText);
    throw new Error(`Erro na requisição: ${response.status}`);
  }
  return response.json();
}
