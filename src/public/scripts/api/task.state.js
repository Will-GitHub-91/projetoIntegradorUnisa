import { storage } from "../utils/storage.js";

class AppState {
  constructor() {
    const savedLocation = storage.getLocation();

    this.currentCategory = savedLocation.category;
    this.currentSubCategory = savedLocation.subcategory;
    this.showCompleted = storage.getShowCompleted();

    this.recurringSubcategories = [
      "diarias",
      "segunda",
      "terça",
      "quarta",
      "quinta",
      "sexta",
      "sabado",
      "domingo",
      "mensais",
    ];
  }

  init() {
    this.applyHighlight();
  }

  isCurrentSubcategoryRecurring() {
    return this.recurringSubcategories.includes(this.currentSubCategory);
  }

  toggleShowCompleted() {
    this.showCompleted = !this.showCompleted;
    storage.setShowCompleted(this.showCompleted);
    return this.showCompleted;
  }

  getEnabledStatus() {
    if (!this.isCurrentSubcategoryRecurring()) {
      return ["pending"];
    }
    return this.showCompleted ? ["pending", "done", "postponed"] : ["pending"];
  }

  updateLocation(category, subCategory) {
    this.removeHighlight();

    this.currentCategory = category;
    this.currentSubCategory = subCategory;

    storage.setLocation(category, subCategory);

    this.applyHighlight();
  }

  applyHighlight() {
    const id = `link-${this.currentCategory}-${this.currentSubCategory}`;
    const el = document.getElementById(id);
    if (el) {
      const span = el.querySelector("span.sub-title");
      if (span) span.classList.add("highlighted");
    }
  }

  removeHighlight() {
    const id = `link-${this.currentCategory}-${this.currentSubCategory}`;
    const el = document.getElementById(id);
    if (el) {
      const span = el.querySelector("span.sub-title");
      if (span) span.classList.remove("highlighted");
    }
  }

  getQueryFilters() {
    const filters = {
      category: this.currentCategory,
      subcategory: this.currentSubCategory,
      timezoneOffset: new Date().getTimezoneOffset(),
    };

    if (!this.showCompleted) {
      filters.paused = 0;
    }

    return filters;
  }

  isPeopleMode() {
    return this.currentCategory === "gerenciamento" && this.currentSubCategory === "pessoas";
  }

  isWorkflowMode() {
    return this.currentCategory === "gerenciamento" && this.currentSubCategory === "fluxos";
  }
}

export const state = new AppState();
