const AppDataSource = require("../../database/data-source");
const AppError = require("../../utils/AppError");

async function createComment({ taskId, userId, orgId, content }) {
  // Verify that the task belongs to the authenticated user's organization
  const tasks = await AppDataSource.query(
    `
    SELECT t.id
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

  if (!tasks[0]) {
    throw new AppError(
      "Task not found",
      404,
      "TASK_NOT_FOUND"
    );
  }

  const comments = await AppDataSource.query(
    `
    INSERT INTO comments (
      task_id,
      user_id,
      content
    )
    VALUES ($1, $2, $3)
    RETURNING
      id,
      task_id,
      user_id,
      content,
      created_at,
      updated_at
    `,
    [taskId, userId, content]
  );

  return comments[0];
}

async function getTaskComments({ taskId, orgId, page, limit }) {
  // First verify that the task belongs to this organization
  const tasks = await AppDataSource.query(
    `
    SELECT t.id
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

  if (!tasks[0]) {
    throw new AppError(
      "Task not found",
      404,
      "TASK_NOT_FOUND"
    );
  }

  const offset = (page - 1) * limit;

  const comments = await AppDataSource.query(
    `
    SELECT
      c.id,
      c.task_id,
      c.user_id,
      c.content,
      c.created_at,
      c.updated_at,

      u.name AS user_name,
      u.email AS user_email

    FROM comments c
    INNER JOIN users u
      ON u.id = c.user_id

    WHERE c.task_id = $1

    ORDER BY c.created_at DESC

    LIMIT $2
    OFFSET $3
    `,
    [taskId, limit, offset]
  );

  const countResult = await AppDataSource.query(
    `
    SELECT COUNT(*)::int AS total
    FROM comments
    WHERE task_id = $1
    `,
    [taskId]
  );

  return {
    comments,
    pagination: {
      page,
      limit,
      total: countResult[0].total,
      totalPages: Math.ceil(countResult[0].total / limit),
    },
  };
}

async function updateComment({
  commentId,
  userId,
  orgId,
  content,
}) {
  const comments = await AppDataSource.query(
    `
    UPDATE comments c
    SET
      content = $1,
      updated_at = NOW()
    FROM tasks t
    INNER JOIN projects p
      ON p.id = t.project_id
    WHERE c.id = $2
      AND c.user_id = $3
      AND c.task_id = t.id
      AND p.org_id = $4
      AND t.deleted_at IS NULL
      AND p.deleted_at IS NULL
    RETURNING
      c.id,
      c.task_id,
      c.user_id,
      c.content,
      c.created_at,
      c.updated_at
    `,
    [content, commentId, userId, orgId]
  );

  if (!comments[0]) {
    throw new AppError(
      "Comment not found or you are not authorized to update it",
      404,
      "COMMENT_NOT_FOUND"
    );
  }

  return comments[0];
}


async function deleteComment({
  commentId,
  userId,
  orgId,
}) {
 const [deletedComments, affectedRows] = await AppDataSource.query(
  `
  DELETE FROM comments c
  USING tasks t
  INNER JOIN projects p
    ON p.id = t.project_id
  WHERE c.id = $1
    AND c.user_id = $2
    AND c.task_id = t.id
    AND p.org_id = $3
    AND t.deleted_at IS NULL
    AND p.deleted_at IS NULL
  RETURNING c.id
  `,
  [commentId, userId, orgId]
);

console.log("Deleted comment result:", deletedComments, affectedRows);

if (affectedRows === 0) {
  throw new AppError(
    "Comment not found or you are not authorized to delete it",
    404,
    "COMMENT_NOT_FOUND"
  );
}

return deletedComments[0];
}

module.exports = {
  createComment,
    getTaskComments,
    updateComment,
    deleteComment,
};