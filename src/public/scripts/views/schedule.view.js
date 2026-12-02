export const scheduleView = {
  _activeTaskId: null,
  _activeLi: null,

  init(onConfirm) {
    const popover = document.getElementById("popover-schedule");
    const btnConfirm = document.getElementById("btn-confirm-sched");
    const btnCancel = document.getElementById("btn-cancel-sched");

    btnCancel.onclick = () => this.hide();

    btnConfirm.onclick = () => {
      const date = document.getElementById("sched-date").value;
      const time = document.getElementById("sched-time").value;

      if (!date || !time) {
        alert("Por favor, selecione data e hora.");
        return;
      }

      onConfirm(this._activeTaskId, { date, time }, this._activeLi);
      this.hide();
    };
  },

  show(btn, li) {
    const popover = document.getElementById("popover-schedule");
    this._activeTaskId = li.dataset.id;
    this._activeLi = li;

    const now = new Date();
    document.getElementById("sched-date").value = now.toISOString().split("T")[0];
    document.getElementById("sched-time").value = "09:00";

    const rect = btn.getBoundingClientRect();

    popover.style.top = `${rect.bottom + window.scrollY + 10}px`;
    popover.style.left = `${rect.left + window.scrollX - 180}px`;

    popover.classList.remove("popover-hidden");

    setTimeout(() => {
      const closeOnOutsideClick = (e) => {
        if (!popover.contains(e.target) && e.target !== btn) {
          this.hide();
          document.removeEventListener("click", closeOnOutsideClick);
        }
      };
      document.addEventListener("click", closeOnOutsideClick);
    }, 0);
  },

  hide() {
    const popover = document.getElementById("popover-schedule");
    popover.classList.add("popover-hidden");
    this._activeTaskId = null;
    this._activeLi = null;
  },
};
