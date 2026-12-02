export class TaskController {
  constructor(taskService) {
    this.taskService = taskService;
  }

  create = async (req, res) => {
    try {
      const taskData = req.body;

      const newTask = await this.taskService.create(taskData);

      return res.status(200).json(newTask);
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  };

  find = async (req, res) => {
    try {
      const filters = req.query;

      if (filters.status) {
        filters.status = Array.isArray(filters.status) ? filters.status : [filters.status];
      }

      const tasks = await this.taskService.find(filters);

      return res.status(200).json(tasks);
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  };

  updateStatus = async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const result = await this.taskService.updateStatus(id, status);

      if (result === undefined) {
        return res.status(404).json({ error: "Task not found" });
      }

      return res.status(200).json({ message: "Status and subtasks updated successfully" });
    } catch (err) {
      const statusCode = err.message.includes("Invalid status") ? 400 : 500;
      return res.status(statusCode).json({ error: err.message });
    }
  };

  async updateField(req, res) {
    try {
      const { id } = req.params;
      const { field, value } = req.body;

      const success = await this.taskService.updateTaskField(id, field, value);

      if (!success) {
        return res.status(404).json({ error: "Tarefa não encontrada" });
      }

      res.json({ message: "Campo atualizado com sucesso" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async reorderTasks(req, res) {
    try {
      const { ids } = req.body;

      await this.taskService.reorderTasks(ids);

      res.status(200).json({ message: "Tasks reordered successfully" });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }

  async getDailyLoad(req, res) {
    try {
      const { categories } = req.query;
      const stats = await this.taskService.getDailyLoad(categories);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async resetDaily(req, res) {
    try {
      const { subcategories } = req.body;
      const result = await this.taskService.resetRecurringTasks(subcategories);
      res.json({ message: "Reset realizado", result });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async resetMonthly(req, res) {
    try {
      const result = await this.taskService.resetMonthlyTasks();
      res.json({ message: "Reset mensal realizado", changes: result });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async transfer(req, res) {
    try {
      const { id, newSubcategory } = req.params;
      const scheduleData = req.body;

      const result = this.taskService.transferSubcategory(id, newSubcategory, scheduleData);

      if (result.changes === 0) return res.status(404).json({ error: "Tarefa não encontrada" });

      res.json({ message: `Transferido para ${newSubcategory}`, changes: result.changes });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getCounters(req, res) {
    try {
      const counters = await this.taskService.getCounters();
      return res.status(200).json(counters);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  async delegate(req, res) {
    try {
      const { id } = req.params;
      const { delegate_to, delegate_deadline } = req.body;

      if (!delegate_to) {
        return res.status(400).json({ error: "O responsável pela delegação é obrigatório." });
      }

      const result = await this.taskService.delegate(id, delegate_to, delegate_deadline);

      if (result.changes === 0) {
        return res.status(404).json({ error: "Tarefa não encontrada." });
      }

      return res.status(200).json({ message: "Tarefa delegada com sucesso." });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  async setPrimaryTask(req, res) {
    try {
      const { id } = req.params;
      const { isPrimary } = req.body;

      if (!id) {
        throw new Error("O ID da tarefa é obrigatório para defini-la como principal.");
      }

      await this.taskService.setPrimaryTask(id, Number(isPrimary));

      return res.status(200).json({
        message: "Tarefa de Hércules definida com sucesso!",
      });
    } catch (err) {
      console.error("Erro no Controller ao definir tarefa principal:", err.message);
      return res.status(400).json({ error: err.message });
    }
  }

  async togglePause(req, res) {
    try {
      const { id } = req.params;
      const { paused } = req.body;

      if (!id) {
        throw new Error("O ID da tarefa é obrigatório para alternar o estado de pausa.");
      }

      await this.taskService.togglePause(id, paused ? 1 : 0);

      return res.status(200).json({
        message: "Estado de pausa da tarefa atualizado com sucesso!",
      });
    } catch (err) {
      console.error("Erro no Controller ao alternar pausa da tarefa:", err.message);
      return res.status(400).json({ error: err.message });
    }
  }
}
