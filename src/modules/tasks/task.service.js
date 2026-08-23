const AppDataSource = require("../../database/data-source");
const AppError = require("../../utils/AppError");
const notificationQueue = require("../../queues/notification.queue");

async function createTask({
  orgId,
  projectId,
  title,
  description,
  status,
  priority,
  dueDate,
}) {
  // Verify the project belongs to the authenticated user's organization.
  // The org_id condition prevents cross-tenant task creation.
  const projects = await AppDataSource.query(
    `
    SELECT id
    FROM projects
    WHERE id = $1
      AND org_id = $2
      AND deleted_at IS NULL
    `,
    [projectId, orgId]
  );

  if (!projects[0]) {
    throw new AppError(
      "Project not found",
      404,
      "PROJECT_NOT_FOUND"
    );
  }

  const tasks = await AppDataSource.query(
    `
    INSERT INTO tasks (
      project_id,
      title,
      description,
      status,
      priority,
      due_date
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING
      id,
      project_id,
      title,
      description,
      status,
      priority,
      due_date,
      created_at,
      updated_at
    `,
    [
      projectId,
      title,
      description || null,
      status,
      priority,
      dueDate || null,
    ]
  );

  return tasks[0];
}

async function getTasks({
  orgId,
  page,
  limit,
  projectId,
  status,
  priority,
  assigneeId,
  search,
  dueDateFrom,
  dueDateTo,
}) {
  const offset = (page - 1) * limit;

  const conditions = [
    "p.org_id = $1",
    "t.deleted_at IS NULL",
    "p.deleted_at IS NULL",
  ];

  const parameters = [orgId];
  let parameterIndex = 2;

  if (search) {
    conditions.push(
      `t.search_vector @@ plainto_tsquery('english', $${parameterIndex})`
    );
    parameters.push(search);
    parameterIndex++;
  }

  if (projectId) {
    conditions.push(`t.project_id = $${parameterIndex}`);
    parameters.push(projectId);
    parameterIndex++;
  }

  if (status) {
    conditions.push(`t.status = $${parameterIndex}`);
    parameters.push(status);
    parameterIndex++;
  }

  if (priority) {
    conditions.push(`t.priority = $${parameterIndex}`);
    parameters.push(priority);
    parameterIndex++;
  }

  if (dueDateFrom) {
  conditions.push(`t.due_date >= $${parameterIndex}`);
  parameters.push(dueDateFrom);
  parameterIndex++;
}

if (dueDateTo) {
  conditions.push(`t.due_date <= $${parameterIndex}`);
  parameters.push(dueDateTo);
  parameterIndex++;
}

  if (assigneeId) {
    conditions.push(`
      EXISTS (
        SELECT 1
        FROM task_assignments ta
        WHERE ta.task_id = t.id
          AND ta.user_id = $${parameterIndex}
      )
    `);

    parameters.push(assigneeId);
    parameterIndex++;
  }

  const whereClause = conditions.join(" AND ");

  const tasks = await AppDataSource.query(
    `
    SELECT
      t.id,
      t.project_id,
      t.title,
      t.description,
      t.status,
      t.priority,
      t.due_date,
      t.created_at,
      t.updated_at,
      p.name AS project_name
    FROM tasks t
    INNER JOIN projects p ON p.id = t.project_id
    WHERE ${whereClause}
    ORDER BY t.created_at DESC
    LIMIT $${parameterIndex}
    OFFSET $${parameterIndex + 1}
    `,
    [...parameters, limit, offset]
  );

  const countResult = await AppDataSource.query(
    `
    SELECT COUNT(*)::int AS total
    FROM tasks t
    INNER JOIN projects p ON p.id = t.project_id
    WHERE ${whereClause}
    `,
    parameters
  );

  return {
    data: tasks,
    pagination: {
      total: countResult[0].total,
      totalPages: Math.ceil(countResult[0].total / limit),
      page,
      limit,
    },
  };
}

async function getTaskById({ taskId, orgId }) {
  const tasks = await AppDataSource.query(
    `
    SELECT
      t.id,
      t.project_id,
      t.title,
      t.description,
      t.status,
      t.priority,
      t.due_date,
      t.created_at,
      t.updated_at
    FROM tasks t
    INNER JOIN projects p
      ON p.id = t.project_id
    WHERE t.id = $1
      AND p.org_id = $2
      AND t.deleted_at IS NULL
      AND p.deleted_at IS NULL
    `,
    [taskId, orgId]
  );

  return tasks[0] || null;
}

async function updateTask({
  taskId,
  orgId,
  title,
  description,
  status,
  priority,
  dueDate,
  hasDescription,
  hasDueDate,
}) {
  const tasks = await AppDataSource.query(
    `
    UPDATE tasks AS t
    SET
      title = COALESCE($3, t.title),

      description = CASE
        WHEN $4 THEN $5::text
        ELSE t.description
      END,

      status = COALESCE($6, t.status),

      priority = COALESCE($7, t.priority),

      due_date = CASE
        WHEN $8 THEN $9::date
        ELSE t.due_date
      END,

      updated_at = NOW()

    FROM projects AS p
    WHERE t.id = $1
      AND t.project_id = p.id
      AND p.org_id = $2
      AND t.deleted_at IS NULL
      AND p.deleted_at IS NULL

    RETURNING
      t.id,
      t.project_id,
      t.title,
      t.description,
      t.status,
      t.priority,
      t.due_date,
      t.created_at,
      t.updated_at
    `,
    [
      taskId,
      orgId,
      title ?? null,
      hasDescription,
      description ?? null,
      status ?? null,
      priority ?? null,
      hasDueDate,
      dueDate ?? null,
    ]
  );

  return tasks[0] || null;
}

async function deleteTask({ taskId, orgId }) {
  const tasks = await AppDataSource.query(
    `
    UPDATE tasks AS t
    SET
      deleted_at = NOW(),
      updated_at = NOW()
    FROM projects AS p
    WHERE t.id = $1
      AND t.project_id = p.id
      AND p.org_id = $2
      AND t.deleted_at IS NULL
      AND p.deleted_at IS NULL
    RETURNING
      t.id,
      t.deleted_at
    `,
    [taskId, orgId]
  );

  return tasks[0] || null;
}

async function assignTask({ taskId, userId, orgId }) {
  const queryRunner = AppDataSource.createQueryRunner();

  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    // Verify task belongs to the current organization.
    const tasks = await queryRunner.query(
      `
      SELECT
        t.id,
        t.title
      FROM tasks t
      INNER JOIN projects p
        ON p.id = t.project_id
      WHERE t.id = $1
        AND p.org_id = $2
        AND t.deleted_at IS NULL
        AND p.deleted_at IS NULL
      `,
      [taskId, orgId]
    );

    const task = tasks[0];

    if (!task) {
      throw new AppError(
        "Task not found",
        404,
        "TASK_NOT_FOUND"
      );
    }

    // Verify the assignee belongs to the same organization.
    const members = await queryRunner.query(
      `
      SELECT
        u.id,
        u.name,
        u.email
      FROM org_members om
      INNER JOIN users u
        ON u.id = om.user_id
      WHERE om.user_id = $1
        AND om.org_id = $2
      `,
      [userId, orgId]
    );

    const assignee = members[0];

    if (!assignee) {
      throw new AppError(
        "User is not a member of this organization",
        400,
        "INVALID_ASSIGNEE"
      );
    }

    // Create assignment.
    const assignments = await queryRunner.query(
      `
      INSERT INTO task_assignments (
        task_id,
        user_id
      )
      VALUES ($1, $2)
      ON CONFLICT (task_id, user_id)
      DO NOTHING
      RETURNING
        task_id,
        user_id,
        created_at
      `,
      [taskId, userId]
    );

    // Already assigned: do not create another notification job.
    if (!assignments[0]) {
      const existing = await queryRunner.query(
        `
        SELECT
          task_id,
          user_id,
          created_at
        FROM task_assignments
        WHERE task_id = $1
          AND user_id = $2
        `,
        [taskId, userId]
      );

      await queryRunner.rollbackTransaction();
      return existing[0];
    }

    const assignment = assignments[0];

    // Enqueue before committing.
    // If Redis/BullMQ fails, the database transaction is rolled back.
    const job = await notificationQueue.add(
      "task-assigned",
      {
        email: assignee.email,
        userName: assignee.name,
        taskTitle: task.title,
        taskId: task.id,
        userId: assignee.id,
      }
    );

    await queryRunner.commitTransaction();

    return {
      ...assignment,
      notificationJobId: job.id,
    };
  } catch (error) {
    await queryRunner.rollbackTransaction();
    throw error;
  } finally {
    await queryRunner.release();
  }
}

async function removeTaskAssignment({ taskId, userId, orgId }) {
  const assignments = await AppDataSource.query(
    `
    DELETE FROM task_assignments ta
    USING tasks t
    INNER JOIN projects p
      ON p.id = t.project_id
    WHERE ta.task_id = $1
      AND ta.user_id = $2
      AND ta.task_id = t.id
      AND p.org_id = $3
      AND t.deleted_at IS NULL
      AND p.deleted_at IS NULL
    RETURNING
      ta.task_id,
      ta.user_id
    `,
    [taskId, userId, orgId]
  );

  return assignments[0] || null;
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