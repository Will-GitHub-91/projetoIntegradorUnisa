import { Workflow } from "../models/workflow.model.js";
import { WorkflowNode } from "../models/workflowNode.model.js";

export class WorkflowService {
  constructor(workflowRepository) {
    this.workflowRepository = workflowRepository;
  }

  create(data) {
    if (!data.title || data.title.trim() === "") {
      throw new Error("É obrigatório inserir um título para o fluxo");
    }

    const newWorkflow = new Workflow(data);

    const id = this.workflowRepository.create(newWorkflow);

    return { ...newWorkflow, id };
  }

  async createStep(data) {
    if (!data.title || data.title.trim() === "") {
      throw new Error("É obrigatório inserir um título para a etapa");
    }

    const parentId = data.parent_id ? Number(data.parent_id) : null;
    data.parent_id = isNaN(parentId) ? null : parentId;

    const isQuestion = data.title.trim().endsWith("?");

    if (isQuestion) {
      data.type = "question";
      const newNode = new WorkflowNode(data);
      const questionId = this.workflowRepository.createStep(newNode);
      const savedQuestion = { ...newNode, id: questionId };

      const simNodeData = new WorkflowNode({
        workflow_id: data.workflow_id,
        parent_id: questionId,
        title: "Sim",
        type: "branch",
        branch_value: "Sim",
        node_order: 1,
        status: "pending",
      });

      const simId = this.workflowRepository.createStep(simNodeData);

      const naoNodeData = new WorkflowNode({
        workflow_id: data.workflow_id,
        parent_id: questionId,
        title: "Não",
        type: "branch",
        branch_value: "Não",
        node_order: 2,
        status: "pending",
      });

      const naoId = this.workflowRepository.createStep(naoNodeData);

      return {
        ...savedQuestion,
        steps: [
          { ...simNodeData, id: simId, steps: [] },
          { ...naoNodeData, id: naoId, steps: [] },
        ],
      };
    }

    data.type = "task";
    const newNode = new WorkflowNode(data);
    const id = this.workflowRepository.createStep(newNode);

    return { ...newNode, id };
  }

  getAll() {
    const workflows = this.workflowRepository.findAll();

    return workflows.map((workflow) => {
      const flatNodes = this.workflowRepository.findNodesByWorkflowId(workflow.id);

      const stepsTree = this.buildTree(flatNodes, null);

      return {
        ...workflow,
        steps: stepsTree,
      };
    });
  }

  buildTree(nodes, parentId = null) {
    return nodes
      .filter((node) => node.parent_id === parentId)
      .map((node) => {
        const children = this.buildTree(nodes, node.id);

        return {
          ...node,
          steps: children,
        };
      });
  }

  updateStatus(id, status) {
    this.validateStatus(status);

    const updates = { status: status };

    if (status === "canceled") {
      const workflowUpdated = this.workflowRepository.update(id, updates);

      this.workflowRepository.updateNodesStatusByWorkflowId(id, "canceled");

      return workflowUpdated;
    }

    return this.workflowRepository.update(id, updates);
  }

  updateStepStatus(id, status) {
    this.validateStatus(status);
    const updates = { status: status };

    return this.workflowRepository.updateStep(id, updates);
  }

  validateStatus(status) {
    const allowed = ["active", "pending", "canceled", "done"];
    if (!allowed.includes(status)) {
      throw new Error(`Status inválido: ${status}`);
    }
  }

  async resetWorkflow(workflowId) {
    const id = Number(workflowId);
    if (isNaN(id)) {
      throw new Error("ID do fluxo inválido.");
    }

    this.workflowRepository.resetAllNodesByWorkflowId(id);

    return true;
  }

  async cloneWorkflow(originalWorkflowId) {
    const fromId = Number(originalWorkflowId);
    if (isNaN(fromId)) throw new Error("ID do fluxo original inválido.");

    const originalWorkflow = this.workflowRepository.getWorkflowById(fromId);
    if (!originalWorkflow) throw new Error("Fluxo original não encontrado.");

    const newWorkflowTitle = `${originalWorkflow.title} (Cópia)`;
    const newWorkflowId = this.workflowRepository.insertWorkflow({
      title: newWorkflowTitle,
      status: "active",
    });

    const originalNodes = this.workflowRepository.getNodesByWorkflowId(fromId);

    const idMap = {};

    const rootNodes = originalNodes.filter((node) => !node.parent_id);
    const childNodes = originalNodes.filter((node) => node.parent_id);

    const cloneNodeTree = (nodesToClone, currentParentId = null) => {
      for (const node of nodesToClone) {
        const newStaticNodeId = this.workflowRepository.insertWorkflowNode({
          workflow_id: newWorkflowId,
          parent_id: currentParentId,
          title: node.title,
          type: node.type,
          status: "pending",
          selected_option: null,
          branch_value: node.branch_value,
        });

        idMap[node.id] = newStaticNodeId;

        const directChildren = childNodes.filter((child) => child.parent_id === node.id);
        if (directChildren.length > 0) {
          cloneNodeTree(directChildren, newStaticNodeId);
        }
      }
    };

    cloneNodeTree(rootNodes, null);

    return this.workflowRepository.getWorkflowWithSteps(newWorkflowId);
  }

  updateWorkflowField(id, field, value, isStep) {
    let fieldsToUpdate = {};

    if (field === "title") {
      fieldsToUpdate = { title: value };
    } else {
      fieldsToUpdate = { [field]: value };
    }

    return this.workflowRepository.update(id, fieldsToUpdate, isStep);
  }
}
