import Sortable from "https://cdn.jsdelivr.net/npm/sortablejs@1.15.0/+esm";

let sortableInstance = null;

export const taskSortable = {
  init(tasksList, onReorderCallback, onVisualReorderCallback) {
    if (!tasksList) return;

    sortableInstance = Sortable.create(tasksList, {
      animation: 150,
      handle: ".task-main",
      ghostClass: "sortable-ghost",

      onEnd: async () => {
        const items = tasksList.querySelectorAll(".task-item");
        const orderedIds = Array.from(items).map((li) => li.dataset.id);

        try {
          await onReorderCallback(orderedIds);
          onVisualReorderCallback();
        } catch (err) {
          console.error("Erro na reordenação:", err.message);
        }
      },
    });
  },

  setEnabled(enabled) {
    if (sortableInstance) {
      sortableInstance.option("disabled", !enabled);
    }
  },
};
