const notificationQueue = require("../queues/notification.queue");

async function testFailedJob() {
  const job = await notificationQueue.add(
    "task-assigned",
    {
      email: "test@example.com",
      userName: "Test User",
      taskTitle: "Failed Notification Test",
      taskId: "test-task-id",
      forceFail: true,
    }
  );

  console.log("Failed test job created:", job.id);

  process.exit(0);
}

testFailedJob().catch((error) => {
  console.error(error);
  process.exit(1);
});