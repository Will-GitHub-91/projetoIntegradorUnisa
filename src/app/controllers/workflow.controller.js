export class WorkflowController {
  constructor(workflowService) {
    this.workflowService = workflowService;
  }

  async getAll(req, res) {
    try {
      const workflows = await this.workflowService.getAll();

      return res.status(200).json(workflows);
    } catch (err) {
      console.error("Erro no Controller ao buscar processos:", err);
      return res.status(400).json({ error: err.message });
    }
  }

  async create(req, res) {
    try {
      const workflowData = req.body;

      const newWorkflow = await this.workflowService.create(workflowData);

      return res.status(200).json(newWorkflow);
    } catch (err) {
      console.error("ERRO COMPLETO NO CREATE:", err);
      return res.status(400).json({ error: err.message });
    }
  }

  async createStep(req, res) {
    try {
      const stepData = req.body;
      const newStep = await this.workflowService.createStep(stepData);
      return res.status(201).json(newStep);
    } catch (err) {
      console.error("Erro ao criar etapa:", err.message);
      return res.status(400).json({ error: err.message });
    }
  }

  updateStatus = async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const sucess = await this.workflowService.updateStatus(id, status);

      if (!sucess) {
        return res.status(404).json({ error: "Workflow não localizado" });
      }

      return res.status(200).json({ message: "Status atualizado com sucesso" });
    } catch (err) {
      const statusCode = err.message.includes("Status inválido") ? 400 : 500;
      return res.status(statusCode).json({ error: err.message });
    }
  };

  async updateStepStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      await this.workflowService.updateStepStatus(id, status);
      return res.status(200).json({ message: "Status da etapa atualizado com sucesso" });
    } catch (err) {
      console.error("ERRO COMPLETO NO PATCH DE STEP:", err);
      return res.status(400).json({ error: err.message });
    }
  }

  async resetWorkflow(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        throw new Error("O ID do fluxo é obrigatório para o reinício.");
      }

      await this.workflowService.resetWorkflow(id);

      return res.status(200).json({
        message: "Fluxo e todas as suas etapas foram reiniciados com sucesso!",
      });
    } catch (err) {
      console.error("Erro no Controller ao reiniciar fluxo:", err.message);
      return res.status(400).json({ error: err.message });
    }
  }

  async cloneWorkflow(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        throw new Error("O ID do fluxo de origem é obrigatório para clonagem.");
      }

      const newClonedWorkflow = await this.workflowService.cloneWorkflow(id);

      return res.status(201).json(newClonedWorkflow);
    } catch (err) {
      console.error("Erro no Controller ao clonar fluxo:", err.message);
      return res.status(400).json({ error: err.message });
    }
  }

  async updateField(req, res) {
    try {
      const { id } = req.params;
      const { field, value, isStep } = req.body;

      const success = await this.workflowService.updateWorkflowField(id, field, value, isStep);

      if (!success) {
        return res.status(404).json({ error: "Fluxo não encontrado" });
      }

      res.json({ message: "Campo atualizado com sucesso" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}
