import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import taskRouter from "./routes/task.routes.js";
import peopleRouter from "./routes/people.routes.js";
import workflowRouter from "./routes/workflow.routes.js";

export const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

app.use("/tasks", taskRouter);
app.use("/people", peopleRouter);
app.use("/workflows", workflowRouter);
