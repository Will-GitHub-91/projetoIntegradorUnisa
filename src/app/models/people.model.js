export class People {
  constructor({ id, name, context, position, active }) {
    this.id = id;
    this.name = name;
    this.context = context || "personal";
    this.position = position || null;
    this.active = active === 1 || active === true;
  }
}
