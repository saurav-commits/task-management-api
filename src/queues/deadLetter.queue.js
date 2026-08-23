const { Queue } = require("bullmq");
const redisConnection = require("../config/redis");

const deadLetterQueue = new Queue("notifications-dlq", {
  connection: redisConnection,
});

module.exports = deadLetterQueue;