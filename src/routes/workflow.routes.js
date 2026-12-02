import { Router } from "express";
import { WorkflowController } from "../app/controllers/workflow.controller.js";
import { WorkflowService } from "../app/services/workflow.service.js";
import { WorkflowRepository } from "../app/repositories/workflow.repository.js";

const router = Router();

const repository = new WorkflowRepository();
const service = new WorkflowService(repository);
const controller = new WorkflowController(service);

router.get("/", controller.getAll.bind(controller));

router.post("/", controller.create.bind(controller));
router.post("/steps", controller.createStep.bind(controller));
router.post("/:id/clone", controller.cloneWorkflow.bind(controller));

router.patch("/:id/status", controller.updateStatus.bind(controller));
router.patch("/steps/:id/status", controller.updateStepStatus.bind(controller));
router.patch("/:id/reset", controller.resetWorkflow.bind(controller));
router.patch("/:id/field", controller.updateField.bind(controller));

export default router;
