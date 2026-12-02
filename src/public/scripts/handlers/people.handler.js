import { state } from "../api/task.state.js";
import { getAllPeople, createPerson, updatePeopleField, deletePerson } from "../api/people.api.js";
import { peopleView } from "../views/index.view.js";
import { toast } from "../views/toast.view.js";

export const peopleHandler = {
  async init() {
    try {
      const people = await getAllPeople();
      peopleView.renderList(people);
    } catch (err) {
      toast.show(err.message, "error");
    }
  },

  async handleNavigation(dataset) {
    const { category, subcategory } = dataset;

    state.updateLocation(category.toLowerCase(), subcategory.toLowerCase());

    if (typeof taskSortable !== "undefined") {
      taskSortable.setEnabled(false);
    }

    peopleView.switchMode("people");

    await this.init();
  },

  async handleAddPerson(event) {
    event.preventDefault();

    const nameInput = document.getElementById("add-person-name");
    const contextInput = document.getElementById("add-person-context");
    const positionInput = document.getElementById("add-person-position");

    const personData = {
      name: nameInput.value.trim(),
      context: contextInput.value,
      position: positionInput.value.trim() || null,
    };

    try {
      await createPerson(personData);

      nameInput.value = "";
      positionInput.value = "";

      await this.init();
      toast.show("Contato adicionado com sucesso!", "success");
    } catch (err) {
      toast.show(err.message, "error");
    }
  },

  async handleToggleStatus(id, currentStatus) {
    try {
      const newStatus = !currentStatus;
      await updatePeopleField(id, "active", newStatus);
      await this.init();
    } catch (err) {
      toast.show(err.message, "error");
    }
  },

  async handleDelete(id) {
    if (!confirm("Tem certeza que deseja excluir este contato?")) return;

    try {
      await deletePerson(id);
      await this.init();
      toast.show("Contato removido.", "success");
    } catch (err) {
      toast.show(err.message, "error");
    }
  },

  async handleInlineEdit(id, field, newValue) {
    try {
      await updatePeopleField(id, field, newValue);

      toast.show("Alteração salva.", "success");
    } catch (err) {
      toast.show(err.message, "error");
      await this.init();
    }
  },
};
