const notificationQueue = require("../../queues/notification.queue");
const AppError = require("../../utils/AppError");

async function getJobById(jobId, orgId) {
  const job = await notificationQueue.getJob(jobId);

  if (!job) {
    throw new AppError(
      "Job not found",
      404,
      "JOB_NOT_FOUND"
    );
  }

  const state = await job.getState();
  let status = state;

  const taskId = job.data.taskId;

if (taskId) {
  const AppDataSource = require("../../database/data-source");

  const tasks = await AppDataSource.query(
    `
    SELECT t.id
    FROM tasks t
    INNER JOIN projects p ON p.id = t.project_id
    WHERE t.id = $1
      AND p.org_id = $2
      AND t.deleted_at IS NULL
      AND p.deleted_at IS NULL
    `,
    [taskId, orgId]
  );

  if (!tasks[0]) {
    throw new AppError(
      "Job not found",
      404,
      "JOB_NOT_FOUND"
    );
  }
}

if (state === "waiting" || state === "delayed") {
  status = "pending";
}

  return {
    id: job.id,
    name: job.name,
    status: state,
    data: job.data,
    attemptsMade: job.attemptsMade,
    failedReason: job.failedReason || null,
    createdAt: job.timestamp
      ? new Date(job.timestamp).toISOString()
      : null,
    processedOn: job.processedOn
      ? new Date(job.processedOn).toISOString()
      : null,
    finishedOn: job.finishedOn
      ? new Date(job.finishedOn).toISOString()
      : null,
  };
}

module.exports = {
  getJobById,
};