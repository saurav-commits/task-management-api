const taskService = require("./task.service");
const AppError = require("../../utils/AppError");

async function createTask(req, res, next) {
  try {
    const task = await taskService.createTask({
      orgId: req.auth.orgId,
      projectId: req.body.projectId,
      title: req.body.title,
      description: req.body.description,
      status: req.body.status,
      priority: req.body.priority,
      dueDate: req.body.dueDate,
    });

    return res.status(201).json({
      message: "Task created successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

async function getTasks(req, res, next) {
  try {
    const result = await taskService.getTasks({
      orgId: req.auth.orgId,

      page: req.validatedQuery.page,
      limit: req.validatedQuery.limit,

      projectId: req.validatedQuery.projectId,
      status: req.validatedQuery.status,
      priority: req.validatedQuery.priority,
      assigneeId: req.validatedQuery.assigneeId,
      search: req.validatedQuery.search,
    });

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

async function getTaskById(req, res, next) {
  try {
    const task = await taskService.getTaskById({
      taskId: req.params.id,
      orgId: req.auth.orgId,
    });

    if (!task) {
      throw new AppError(
        "Task not found",
        404,
        "TASK_NOT_FOUND"
      );
    }

    return res.status(200).json({
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

async function updateTask(req, res, next) {
  try {
    const task = await taskService.updateTask({
      taskId: req.params.id,
      orgId: req.auth.orgId,

      title: req.body.title,
      description: req.body.description,
      status: req.body.status,
      priority: req.body.priority,
      dueDate: req.body.dueDate,

      hasDescription: Object.prototype.hasOwnProperty.call(
        req.body,
        "description"
      ),

      hasDueDate: Object.prototype.hasOwnProperty.call(
        req.body,
        "dueDate"
      ),
    });

    if (!task) {
      throw new AppError(
        "Task not found",
        404,
        "TASK_NOT_FOUND"
      );
    }

    return res.status(200).json({
      message: "Task updated successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

async function deleteTask(req, res, next) {
  try {
    const task = await taskService.deleteTask({
      taskId: req.params.id,
      orgId: req.auth.orgId,
    });

    if (!task) {
      throw new AppError(
        "Task not found",
        404,
        "TASK_NOT_FOUND"
      );
    }

    return res.status(200).json({
      message: "Task deleted successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

async function assignTask(req, res, next) {
  try {
    const assignment = await taskService.assignTask({
      taskId: req.params.id,
      userId: req.body.userId,
      orgId: req.auth.orgId,
    });

    return res.status(201).json({
      message: "Task assigned successfully",
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
}

async function removeTaskAssignment(req, res, next) {
  try {
    const assignment = await taskService.removeTaskAssignment({
      taskId: req.params.id,
      userId: req.params.userId,
      orgId: req.auth.orgId,
    });

    if (!assignment) {
      throw new AppError(
        "Task assignment not found",
        404,
        "TASK_ASSIGNMENT_NOT_FOUND"
      );
    }

    return res.status(200).json({
      message: "Task assignment removed successfully",
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  assignTask,
  removeTaskAssignment,
};