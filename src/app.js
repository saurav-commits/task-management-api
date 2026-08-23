const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const authRoutes = require("./modules/auth/auth.routes");
const projectRoutes = require("./modules/projects/project.routes");
const taskRoutes = require("./modules/tasks/task.routes");
const commentRoutes = require("./modules/comments/comment.routes");

const errorHandler = require("./middleware/errorHandler");
const memberRoutes = require("./modules/members/member.routes");
const jobRoutes = require("./modules/jobs/jobs.routes");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Task Management API is running",
  });
});


// Authentication routes
app.use("/auth", authRoutes);
app.use("/projects", projectRoutes);
app.use("/tasks", taskRoutes);
app.use(commentRoutes);
app.use(memberRoutes);
app.use("/jobs", jobRoutes);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));


// Global error handler must be registered after routes.
app.use(errorHandler);

module.exports = app;