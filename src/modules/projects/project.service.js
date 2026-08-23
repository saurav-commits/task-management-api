const AppDataSource = require("../../database/data-source");

async function createProject({ orgId, name, description }) {
  const projects = await AppDataSource.query(
    `
    INSERT INTO projects (org_id, name, description)
    VALUES ($1, $2, $3)
    RETURNING
      id,
      org_id,
      name,
      description,
      created_at,
      updated_at
    `,
    [orgId, name, description || null]
  );

  return projects[0];
}

async function getProjectById({ projectId, orgId }) {
  const projects = await AppDataSource.query(
    `
    SELECT
      id,
      org_id,
      name,
      description,
      created_at,
      updated_at
    FROM projects
    WHERE id = $1
      AND org_id = $2
      AND deleted_at IS NULL
    `,
    [projectId, orgId]
  );

  return projects[0] || null;
}

async function getProjects({ orgId, page, limit }) {
  const offset = (page - 1) * limit;

  // Every project query is scoped by orgId to prevent cross-tenant access.
  const projects = await AppDataSource.query(
    `
    SELECT
      id,
      org_id,
      name,
      description,
      created_at,
      updated_at
    FROM projects
    WHERE org_id = $1
      AND deleted_at IS NULL
    ORDER BY created_at DESC
    LIMIT $2
    OFFSET $3
    `,
    [orgId, limit, offset]
  );

  const countResult = await AppDataSource.query(
    `
    SELECT COUNT(*)::int AS total
    FROM projects
    WHERE org_id = $1
      AND deleted_at IS NULL
    `,
    [orgId]
  );

  return {
    data: projects,
    total: countResult[0].total,
    page,
    limit,
  };
}

async function updateProject({ projectId, orgId, name, description }) {
  const projects = await AppDataSource.query(
    `
    UPDATE projects
    SET
      name = COALESCE($3, name),
      description = CASE
        WHEN $4::text IS NULL THEN description
        ELSE $4
      END,
      updated_at = NOW()
    WHERE id = $1
      AND org_id = $2
      AND deleted_at IS NULL
    RETURNING
      id,
      org_id,
      name,
      description,
      created_at,
      updated_at
    `,
    [projectId, orgId, name ?? null, description]
  );

  return projects[0] || null;
}

async function deleteProject({ projectId, orgId }) {
  const projects = await AppDataSource.query(
    `
    UPDATE projects
    SET
      deleted_at = NOW(),
      updated_at = NOW()
    WHERE id = $1
      AND org_id = $2
      AND deleted_at IS NULL
    RETURNING
      id,
      org_id,
      name,
      deleted_at
    `,
    [projectId, orgId]
  );

  return projects[0] || null;
}

async function getProjectDashboard({ projectId, orgId }) {
  const result = await AppDataSource.query(
    `
    SELECT
      p.id AS project_id,
      p.name AS project_name,

      COUNT(t.id)::int AS total_tasks,

      COUNT(t.id) FILTER (
        WHERE t.status = 'todo'
      )::int AS todo_tasks,

      COUNT(t.id) FILTER (
        WHERE t.status = 'in_progress'
      )::int AS in_progress_tasks,

      COUNT(t.id) FILTER (
        WHERE t.status = 'done'
      )::int AS done_tasks

    FROM projects p
    LEFT JOIN tasks t
      ON t.project_id = p.id
      AND t.deleted_at IS NULL

    WHERE p.id = $1
      AND p.org_id = $2
      AND p.deleted_at IS NULL

    GROUP BY p.id, p.name
    `,
    [projectId, orgId]
  );

  return result[0] || null;
}

module.exports = {
  createProject,
  getProjectById,
  getProjects,
  updateProject,
  deleteProject,
  getProjectDashboard,
};