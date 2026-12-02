import { arrBtnAction } from "./task.config.view.js";

export const actionsMenuView = {
  show(anchorBtn, taskId, subcategory) {
    this.hide();

    const menu = document.createElement("div");
    menu.id = "actions-menu-dropdown";
    menu.classList.add("popover-menu");
    menu.dataset.taskId = taskId;

    const extraActions = arrBtnAction.filter((btn) => btn.isExtra);

    extraActions.forEach((action) => {
      if (action.hiddenIn && action.hiddenIn.includes(subcategory)) {
        return;
      }

      const item = document.createElement("button");
      item.className = `menu-item btn-action btn-${action.class}`;
      item.dataset.taskId = taskId;
      item.title = action.title;

      if (action.target) {
        item.dataset.target = action.target;
      }

      item.innerHTML = `<span>${action.symbol}</span>`;
      menu.appendChild(item);
    });

    document.body.appendChild(menu);
    this._positionMenu(anchorBtn, menu);

    setTimeout(() => {
      document.addEventListener("click", this._clickOutsideHandler);
    }, 0);
  },

  hide() {
    const menu = document.getElementById("actions-menu-dropdown");
    if (menu) menu.remove();
    document.removeEventListener("click", this._clickOutsideHandler);
  },

  _positionMenu(anchor, menu) {
    const rect = anchor.getBoundingClientRect();
    menu.style.top = `${rect.bottom + window.scrollY + 5}px`;
    menu.style.left = `${rect.right + window.scrollX - menu.offsetWidth}px`;
  },

  _clickOutsideHandler(e) {
    const menu = document.getElementById("actions-menu-dropdown");
    if (menu && !menu.contains(e.target)) {
      actionsMenuView.hide();
    }
  },
};
