const express = require("express");

const authenticate = require("../../middleware/authenticate");
const validate = require("../../middleware/validate");
const validateQuery = require("../../middleware/validateQuery");
const taskController = require("./task.controller");

const {
  createTaskSchema,
  taskListQuerySchema,
  updateTaskSchema,
  assignTaskSchema,
} = require("./task.validation");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Tasks
 *     description: Task management and task assignment endpoints
 */

/**
 * @swagger
 * /tasks:
 *   post:
 *     tags: [Tasks]
 *     summary: Create a task
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             projectId: 76b4b87b-18ce-4a33-abed-b1e24f3639d7
 *             title: Implement dashboard
 *             description: Create the project dashboard
 *             status: todo
 *             priority: high
 *             dueDate: 2026-09-10
 *     responses:
 *       201:
 *         description: Task created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 */
router.post(
  "/",
  authenticate,
  validate(createTaskSchema),
  taskController.createTask
);

/**
 * @swagger
 * /tasks:
 *   get:
 *     tags: [Tasks]
 *     summary: Get tasks
 *     description: Returns tasks for the authenticated user's organization with filtering and pagination.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 10
 *       - in: query
 *         name: projectId
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           example: todo
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           example: high
 *       - in: query
 *         name: assigneeId
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *           example: navigation
 *       - in: query
 *         name: dueDateFrom
 *         schema:
 *           type: string
 *           format: date
 *         example: 2026-08-25

 *       - in: query
 *         name: dueDateTo
 *         schema:
 *           type: string
 *           format: date
 *         example: 2026-09-10
 *     responses:
 *       200:
 *         description: Tasks fetched successfully
 *       401:
 *         description: Authentication required
 */
router.get(
  "/",
  authenticate,
  validateQuery(taskListQuerySchema),
  taskController.getTasks
);

/**
 * @swagger
 * /tasks/{id}:
 *   get:
 *     tags: [Tasks]
 *     summary: Get a task by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Task fetched successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Access denied
 *       404:
 *         description: Task not found
 */
router.get(
  "/:id",
  authenticate,
  taskController.getTaskById
);

/**
 * @swagger
 * /tasks/{id}:
 *   patch:
 *     tags: [Tasks]
 *     summary: Update a task
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             title: Updated dashboard task
 *             status: in_progress
 *             priority: urgent
 *     responses:
 *       200:
 *         description: Task updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Task not found
 */
router.patch(
  "/:id",
  authenticate,
  validate(updateTaskSchema),
  taskController.updateTask
);

/**
 * @swagger
 * /tasks/{id}:
 *   delete:
 *     tags: [Tasks]
 *     summary: Delete a task
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Task deleted successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Task not found
 */
router.delete(
  "/:id",
  authenticate,
  taskController.deleteTask
);

/**
 * @swagger
 * /tasks/{id}/assignments:
 *   post:
 *     tags: [Tasks]
 *     summary: Assign a user to a task
 *     description: Assigns an organization member to a task and queues an asynchronous notification.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             userId: fdf5fc8a-adb5-49a0-a010-a84643109315
 *     responses:
 *       201:
 *         description: Task assigned successfully
 *       400:
 *         description: Invalid assignee
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Task not found
 */
router.post(
  "/:id/assignments",
  authenticate,
  validate(assignTaskSchema),
  taskController.assignTask
);

/**
 * @swagger
 * /tasks/{id}/assignments/{userId}:
 *   delete:
 *     tags: [Tasks]
 *     summary: Remove a user from a task
 *     description: Removes an existing task assignment.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Task assignment removed successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Assignment not found
 */
router.delete(
  "/:id/assignments/:userId",
  authenticate,
  taskController.removeTaskAssignment
);

/**
 * @swagger
 * /tasks/tasks:
 *   get:
 *     tags: [Tasks]
 *     summary: Get tasks (legacy duplicate route)
 *     description: This route currently maps to /tasks/tasks because the router is mounted at /tasks.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tasks fetched successfully
 */
router.get(
  "/tasks",
  authenticate,
  validateQuery(taskListQuerySchema),
  taskController.getTasks
);

module.exports = router;