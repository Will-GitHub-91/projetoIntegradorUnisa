import { Router } from "express";
import { TaskController } from "../app/controllers/task.controller.js";
import { TaskService } from "../app/services/task.service.js";
import { TaskRepository } from "../app/repositories/task.repository.js";

const router = Router();

const repository = new TaskRepository();
const service = new TaskService(repository);
const controller = new TaskController(service);

router.get("/", controller.find.bind(controller));
router.get("/daily-load", controller.getDailyLoad.bind(controller));
router.get("/counters", controller.getCounters.bind(controller));

router.post("/", controller.create.bind(controller));
router.post("/reset-daily", controller.resetDaily.bind(controller));
router.post("/reset-monthly", controller.resetMonthly.bind(controller));

router.patch("/reorder", controller.reorderTasks.bind(controller));
router.patch("/:id/status", controller.updateStatus.bind(controller));
router.patch("/:id/field", controller.updateField.bind(controller));
router.patch("/:id/transfer/:newSubcategory", controller.transfer.bind(controller));
router.patch("/:id/delegate", controller.delegate.bind(controller));
router.patch("/:id/primary", controller.setPrimaryTask.bind(controller));
router.patch("/:id/pause", controller.togglePause.bind(controller));

export default router;
