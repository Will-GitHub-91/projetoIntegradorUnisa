export const dom = {
  clearInputs(...inputs) {
    inputs.forEach((inp) => {
      if (inp) inp.value = "";
    });
  },

  clearElements(...elements) {
    elements.forEach((el) => {
      if (el) el.textContent = "";
    });
  },

  appendTask(li) {
    const tasksList = document.getElementById("tasks-list");
    tasksList.appendChild(li);
  },

  show(el) {
    el.classList.remove("hidden");
  },

  hidden(el) {
    el.classList.add("hidden");
  },

  removeUnderscore(text) {
    if (text === null || text === undefined) return "";
    return String(text).replace(/_/g, " ");
  },

  setValues(map) {
    Object.entries(map).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    });
  },
};
