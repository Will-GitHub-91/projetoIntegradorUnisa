let toastTimer = null;

export const toast = {
  show(message, type = "success", duration = 5000) {
    const container = document.getElementById("toast-container");
    const messageEl = document.getElementById("toast-message");

    if (!container || !messageEl) return;

    if (toastTimer) clearTimeout(toastTimer);

    messageEl.textContent = message;

    container.classList.remove("success", "error", "toast-hidden");
    container.classList.add(type);
    container.setAttribute("role", type === "error" ? "alert" : "status");

    if (type === "error") duration = 7000;

    toastTimer = setTimeout(() => {
      this.hide();
    }, duration);

    document.getElementById("toast-close").onclick = () => this.hide();
  },

  hide() {
    const container = document.getElementById("toast-container");
    if (container) {
      container.classList.add("toast-hidden");
      toastTimer = null;
    }
  },
};
