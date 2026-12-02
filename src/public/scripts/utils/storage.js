const KEYS = {
  CATEGORY: "currentCategory",
  SUBCATEGORY: "currentSubCategory",
  SHOW_COMPLETED: "showCompleted",
};

export const storage = {
  set(key, value) {
    try {
      const serializedValue = typeof value === "string" ? value : JSON.stringify(value);
      localStorage.setItem(key, serializedValue);
    } catch (err) {
      console.error("Erro ao salvar no localStorage", err);
    }
  },

  get(key, defaultValue = null) {
    const value = localStorage.getItem(key);
    if (value === null) return defaultValue;
    return value;
  },

  getLocation() {
    return {
      category: this.get(KEYS.CATEGORY, "pessoais"),
      subcategory: this.get(KEYS.SUBCATEGORY, "diarias"),
    };
  },

  setLocation(category, subcategory) {
    this.set(KEYS.CATEGORY, category);
    this.set(KEYS.SUBCATEGORY, subcategory);
  },

  getShowCompleted() {
    return this.get(KEYS.SHOW_COMPLETED) === "true";
  },

  setShowCompleted(value) {
    this.set(KEYS.SHOW_COMPLETED, value);
  },
};
