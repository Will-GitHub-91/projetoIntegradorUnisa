const API_URL = "/people";

export async function getAllPeople() {
  const response = await fetch(API_URL);
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Erro ao buscar pessoas");
  }
  return response.json();
}

export async function createPerson(personData) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(personData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Erro ao criar pessoa");
  }
  return response.json();
}

export async function updatePeopleField(id, field, value) {
  const response = await fetch(`${API_URL}/${id}/field`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ field, value }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Erro ao atualizar campo da pessoa");
  }
  return response.json();
}

export async function deletePerson(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Erro ao deletar pessoa");
  }
  return true;
}
