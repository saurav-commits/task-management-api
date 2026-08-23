const express = require("express");

const authenticate = require("../../middleware/authenticate");
const validate = require("../../middleware/validate");
const validateQuery = require("../../middleware/validateQuery");
const projectController = require("./project.controller");
const authorize = require("../../middleware/authorize");

const {
  createProjectSchema,
  projectListQuerySchema,
  updateProjectSchema,
} = require("./project.validation");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Projects
 *     description: Project management endpoints
 */

/**
 * @swagger
 * /projects:
 *   post:
 *     tags: [Projects]
 *     summary: Create a project
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             name: Website Redesign
 *             description: Redesign the company website
 *     responses:
 *       201:
 *         description: Project created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 */
router.post(
  "/",
  authenticate,
  validate(createProjectSchema),
  projectController.createProject
);

/**
 * @swagger
 * /projects/{id}:
 *   get:
 *     tags: [Projects]
 *     summary: Get a project by ID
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
 *         description: Project fetched successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Project not found
 */
router.get(
  "/:id",
  authenticate,
  projectController.getProjectById
);

/**
 * @swagger
 * /projects:
 *   get:
 *     tags: [Projects]
 *     summary: Get organization projects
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
 *     responses:
 *       200:
 *         description: Projects fetched successfully
 *       401:
 *         description: Authentication required
 */
router.get(
  "/",
  authenticate,
  validateQuery(projectListQuerySchema),
  projectController.getProjects
);

/**
 * @swagger
 * /projects/{id}:
 *   patch:
 *     tags: [Projects]
 *     summary: Update a project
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
 *             name: Updated Website Redesign
 *             description: Updated project description
 *     responses:
 *       200:
 *         description: Project updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Project not found
 */
router.patch(
  "/:id",
  authenticate,
  validate(updateProjectSchema),
  projectController.updateProject
);

/**
 * @swagger
 * /projects/{id}:
 *   delete:
 *     tags: [Projects]
 *     summary: Delete a project
 *     description: Requires org_admin role.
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
 *         description: Project deleted successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Project not found
 */
router.delete(
  "/:id",
  authenticate,
  authorize("org_admin"),
  projectController.deleteProject
);

/**
 * @swagger
 * /projects/{id}/dashboard:
 *   get:
 *     tags: [Projects]
 *     summary: Get project dashboard
 *     description: Returns dashboard information and statistics for a project.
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
 *         description: Project dashboard fetched successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Project not found
 */
router.get(
  "/:id/dashboard",
  authenticate,
  projectController.getProjectDashboard
);

module.exports = router;