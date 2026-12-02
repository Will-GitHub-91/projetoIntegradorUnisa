export class PeopleService {
  constructor(peopleRepository) {
    this.peopleRepository = peopleRepository;
  }

  getAllPeople() {
    return this.peopleRepository.findAll();
  }

  getPeopleByContext(context) {
    if (!["personal", "work"].includes(context)) {
      throw new Error("Contexto inválido");
    }
    return this.peopleRepository.findByContext(context);
  }

  createPerson(data) {
    if (!data.name || data.name.trim() === "") {
      throw new Error("O nome é obrigatório");
    }

    const personId = this.peopleRepository.create({
      name: data.name.trim(),
      context: data.context || "personal",
      position: data.position || null,
      active: 1,
    });

    return this.peopleRepository.findById(personId);
  }

  updatePersonField(id, field, value) {
    const allowedFields = ["name", "context", "position", "active"];
    if (!allowedFields.includes(field)) {
      throw new Error("Campo inválido para atualização");
    }

    let processedValue = value;
    if (field === "active") {
      processedValue = value ? 1 : 0;
    }

    this.peopleRepository.updateField(id, field, processedValue);
    return this.peopleRepository.findById(id);
  }

  deletePerson(id) {
    const person = this.peopleRepository.findById(id);
    if (!person) throw new Error("Pessoa não encontrada");

    return this.peopleRepository.delete(id);
  }
}
