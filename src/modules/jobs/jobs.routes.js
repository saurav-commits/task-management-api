const express = require("express");

const jobsController = require("./jobs.controller");
const authenticate = require("../../middleware/authenticate");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Jobs
 *     description: Background job monitoring endpoints
 */

/**
 * @swagger
 * /jobs/{id}:
 *   get:
 *     tags: [Jobs]
 *     summary: Get background job status
 *     description: >
 *       Returns the status and details of a background notification job.
 *       Access is restricted to jobs associated with the authenticated
 *       user's organization.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: BullMQ job ID
 *         schema:
 *           type: string
 *           example: "1"
 *     responses:
 *       200:
 *         description: Job fetched successfully
 *         content:
 *           application/json:
 *             example:
 *               message: Job fetched successfully
 *               data:
 *                 id: "1"
 *                 name: task-assigned
 *                 status: completed
 *                 data:
 *                   email: bob@acme.com
 *                   userName: Bob Member
 *                   taskTitle: Assignment test task
 *                   taskId: f621088b-0917-455d-ad9e-2cd1346c84a8
 *                 attemptsMade: 1
 *                 failedReason: null
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Access denied to this job
 *       404:
 *         description: Job not found
 */
router.get(
  "/:id",
  authenticate,
  jobsController.getJobById
);

module.exports = router;