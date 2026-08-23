const { Worker } = require("bullmq");
const redisConnection = require("../config/redis");
const deadLetterQueue = require("../queues/deadLetter.queue");

const notificationWorker = new Worker(
  "notifications",
  async (job) => {
    console.log(`Processing notification job ${job.id}`);
//     if (job.data.forceFail) {
//     throw new Error("Forced notification failure for testing");
//   }
  
    const { email, userName, taskTitle, taskId } = job.data;

    // Mock email sending for now.
    // The assignment explicitly allows mock email sending.
    console.log("Sending email notification...");
    console.log({
      to: email,
      userName,
      taskTitle,
      taskId,
    });

    // Simulate email processing.
    await new Promise((resolve) => setTimeout(resolve, 500));

    console.log(`Notification sent for job ${job.id}`);

    return {
      message: "Email notification sent successfully",
      taskId,
      email,
    };
  },
  {
    connection: redisConnection,
  }
);

notificationWorker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

notificationWorker.on("failed", async (job, error) => {
  console.error(
    `Job ${job?.id} failed on attempt ${job?.attemptsMade}:`,
    error.message
  );

  // Move permanently failed jobs to the dead-letter queue.
  if (job && job.attemptsMade >= job.opts.attempts) {
    await deadLetterQueue.add(
      "failed-notification",
      {
        originalJobId: job.id,
        data: job.data,
        error: error.message,
        failedAt: new Date().toISOString(),
      },
      {
        removeOnComplete: false,
        removeOnFail: false,
      }
    );

    console.error(`Job ${job.id} moved to dead-letter queue`);
  }
});

console.log("Notification worker started");

module.exports = notificationWorker;