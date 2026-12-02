const BASE_URL = "http://localhost:3000";

export async function saveTask(taskData) {
  try {
    const response = await fetch("/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(taskData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Error saving task");
    }

    return await response.json();
  } catch (err) {
    console.error("Request error:", err);
    throw err;
  }
}

export async function getTasks(filters = {}) {
  try {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((v) => params.append(key, v));
      } else if (value !== undefined && value !== null) {
        params.append(key, value);
      }
    });

    const queryParams = params.toString();
    const url = queryParams ? `/tasks?${queryParams}` : "/tasks";

    const response = await fetch(url, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Error fetching tasks");
    }

    return await response.json();
  } catch (err) {
    console.error("Fetch error:", err);
    throw err;
  }
}

export async function updateStatus(id, status) {
  try {
    const response = await fetch(`/tasks/${id}/status`, {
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

export async function updateTaskField(id, field, value) {
  const response = await fetch(`/tasks/${id}/field`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ field, value }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Erro do Servidor (HTML):", errorText);
    throw new Error(`Erro na requisição: ${response.status}`);
  }
  return response.json();
}

export async function reorderTasks(ids) {
  const response = await fetch("/tasks/reorder", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to reorder tasks");
  }

  return await response.json();
}

export async function fetchDailyLoad(categories = null) {
  let url = "/tasks/daily-load";

  if (categories && categories.length > 0) {
    const params = new URLSearchParams({ categories: categories.join(",") });
    url += `?${params.toString()}`;
  }

  const response = await fetch(url);
  if (!response.ok) throw new Error("Erro ao buscar carga diária");
  return response.json();
}

export async function resetDailyTasks(subcategories) {
  const response = await fetch(`/tasks/reset-daily`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subcategories }),
  });
  return response.json();
}

export async function resetMonthlyCycle() {
  const response = await fetch("/tasks/reset-monthly", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Erro ao resetar o ciclo das tarefas mensais");
  }

  return await response.json();
}

export async function transferTask(id, targetSubcategory, scheduleData = null) {
  const options = {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
  };

  if (scheduleData) {
    options.body = JSON.stringify(scheduleData);
  }

  const response = await fetch(`/tasks/${id}/transfer/${targetSubcategory}`, options);
  const data = await response.json();

  if (!response.ok) throw new Error(data.error || "Erro na requisição");

  return data;
}

export async function getCounters() {
  const response = await fetch("/tasks/counters");
  if (!response.ok) throw new Error("Erro ao carregar contadores");
  return response.json();
}

export async function delegateTask(taskId, delegationData) {
  const response = await fetch(`/tasks/${taskId}/delegate`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(delegationData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Erro ao delegar tarefa na API");
  }

  return await response.json();
}

export async function updateTaskPrimaryStatus(taskId, isPrimary) {
  const response = await fetch(`/tasks/${taskId}/primary`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isPrimary }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Erro ao definir a tarefa principal no servidor.");
  }

  return response.json();
}

export async function toggleTaskPause(taskId, paused) {
  const response = await fetch(`/tasks/${taskId}/pause`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ paused }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || errorData.message || "Erro ao alternar pausa da tarefa.");
  }

  return await response.json();
}
