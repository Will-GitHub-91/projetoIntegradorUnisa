export const taskUtilsView = {
  format: {
    minutes: (value) => {
      const intValue = Math.floor(parseFloat(value) || 0);
      return `${intValue} min`;
    },

    percent: (value) => {
      const num = parseFloat(value) || 0;
      const displayNum = num <= 1 && num > 0 ? (num * 100).toFixed(0) : num;
      return `${displayNum}%`;
    },

    time: (value) => value || "--:--",

    duration: (totalMinutes) => {
      if (!totalMinutes) return "0 min";
      const hours = Math.floor(totalMinutes / 60);
      const mins = Math.floor(totalMinutes % 60);
      return hours > 0 ? `${hours}h ${mins}min` : `${mins}min`;
    },
  },

  getParentId(li) {
    const parentLi = li.parentElement.closest(".task-item");
    return parentLi ? parentLi.dataset.id : null;
  },

  getTitleText(li) {
    return li.querySelector(".task-title-span").textContent.trim();
  },

  syncSavedTask(li, savedData) {
    li.dataset.id = savedData.id;
    const cb = li.querySelector('input[type="checkbox"]');
    if (cb) cb.id = `task-${savedData.id}`;
  },

  validateEstimate(span) {
    let val = span.textContent.trim();
    if (val === "" || isNaN(val)) val = 0;
    return +val;
  },

  updateEstimateDisplay(li, value) {
    const est = li.querySelector(".estimate-span");
    const ext = li.querySelector(".extended-estimate-span");
    if (est) est.textContent = value;
    if (ext) ext.textContent = value + value * 0.5;
  },

  removeTaskLine(li) {
    li.remove();
  },
};
