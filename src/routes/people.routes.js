import { Router } from "express";
import { PeopleRepository } from "../app/repositories/people.repository.js";
import { PeopleService } from "../app/services/people.service.js";
import { PeopleController } from "../app/controllers/people.controller.js";

const router = Router();

const repository = new PeopleRepository();
const service = new PeopleService(repository);
const controller = new PeopleController(service);

router.get("/", controller.getAll.bind(controller));

router.post("/", controller.create.bind(controller));

router.patch("/:id/field", controller.updateField.bind(controller));

router.delete("/:id", controller.delete.bind(controller));

export default router;
