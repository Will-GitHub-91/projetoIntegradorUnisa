import { getAllPeople } from "../api/people.api.js";
import { state } from "../api/task.state.js";

export const delegateView = {
  async show(anchorBtn, taskId) {
    const popover = document.getElementById("popover-delegate");
    const select = document.getElementById("delegate-person-select");

    select.size = 5;
    select.innerHTML = '<option value="">Carregando...</option>';
    popover.classList.remove("popover-hidden");
    popover.dataset.taskId = taskId;

    this._positionPopover(anchorBtn, popover);

    try {
      const people = await getAllPeople();
      const currentCat = state.currentCategory;

      const filteredPeople = people.filter((p) => {
        if (!p.active) return false;

        if (currentCat === "trabalho") {
          return p.context === "work";
        }

        return p.context === "personal";
      });

      if (filteredPeople.length === 0) {
        select.innerHTML = '<option value="">Nenhuma pessoa encontrada</option>';
      } else {
        select.innerHTML = filteredPeople
          .map((p) => `<option value="${p.id}">${p.name} ${p.position ? `(${p.position})` : ""}</option>`)
          .join("");

        select.size = filteredPeople.length > 8 ? 8 : filteredPeople.length || 1;
      }
    } catch (err) {
      select.innerHTML = '<option value="">Erro ao carregar</option>';
    }
  },

  hide() {
    document.getElementById("popover-delegate").classList.add("popover-hidden");
  },

  _positionPopover(anchor, popover) {
    const rect = anchor.getBoundingClientRect();
    popover.style.top = `${rect.bottom + window.scrollY - 34}px`;
    popover.style.left = `${rect.left + window.scrollX - 100}px`;
  },
};
