export class PeopleController {
  constructor(peopleService) {
    this.peopleService = peopleService;
  }

  async getAll(req, res) {
    try {
      const people = this.peopleService.getAllPeople();
      res.json(people);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  async create(req, res) {
    try {
      const newPerson = this.peopleService.createPerson(req.body);
      res.status(201).json(newPerson);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }

  async updateField(req, res) {
    try {
      const { id } = req.params;
      const { field, value } = req.body;
      const updatedPerson = this.peopleService.updatePersonField(id, field, value);
      res.json(updatedPerson);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }

  async delete(req, res) {
    try {
      const { id } = req.params;
      this.peopleService.deletePerson(id);
      res.status(204).send();
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
}
