const projectService = require("./project.service");
const AppError = require("../../utils/AppError");

async function createProject(req, res, next) {
  try {
    const project = await projectService.createProject({
      orgId: req.auth.orgId,
      name: req.body.name,
      description: req.body.description,
    });

    return res.status(201).json({
      message: "Project created successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
}
async function getProjectById(req, res, next) {
  try {
    const project = await projectService.getProjectById({
      projectId: req.params.id,
      orgId: req.auth.orgId,
    });

    if (!project) {
      throw new AppError(
        "Project not found",
        404,
        "PROJECT_NOT_FOUND"
      );
    }

    return res.status(200).json({
      data: project,
    });
  } catch (error) {
    next(error);
  }
}

async function getProjects(req, res, next) {
  try {
    const result = await projectService.getProjects({
      orgId: req.auth.orgId,
      page: req.validatedQuery.page,
      limit: req.validatedQuery.limit,
    });

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

async function updateProject(req, res, next) {
  try {
    const project = await projectService.updateProject({
      projectId: req.params.id,
      orgId: req.auth.orgId,
      name: req.body.name,
      description: req.body.description,
    });

    if (!project) {
      throw new AppError(
        "Project not found",
        404,
        "PROJECT_NOT_FOUND"
      );
    }

    return res.status(200).json({
      message: "Project updated successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
}

async function deleteProject(req, res, next) {
  try {
    const project = await projectService.deleteProject({
      projectId: req.params.id,
      orgId: req.auth.orgId,
    });

    if (!project) {
      throw new AppError(
        "Project not found",
        404,
        "PROJECT_NOT_FOUND"
      );
    }

    return res.status(200).json({
      message: "Project deleted successfully",
      data: {
        id: project.id,
        deletedAt: project.deleted_at,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getProjectDashboard(req, res, next) {
  try {
    const dashboard = await projectService.getProjectDashboard({
      projectId: req.params.id,
      orgId: req.auth.orgId,
    });

    if (!dashboard) {
      throw new AppError(
        "Project not found",
        404,
        "PROJECT_NOT_FOUND"
      );
    }

    return res.status(200).json({
      data: {
        project: {
          id: dashboard.project_id,
          name: dashboard.project_name,
        },
        tasks: {
          total: dashboard.total_tasks,
          todo: dashboard.todo_tasks,
          inProgress: dashboard.in_progress_tasks,
          done: dashboard.done_tasks,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createProject,
  getProjectById,
  getProjects,
  updateProject,
  deleteProject,
  getProjectDashboard,
};