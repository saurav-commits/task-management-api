const express = require("express");

const router = express.Router();

const authenticate = require("../../middleware/authenticate");
const validate = require("../../middleware/validate");
const validateQuery = require("../../middleware/validateQuery");
const commentController = require("./comment.controller");

const {
  createCommentSchema,
  commentListQuerySchema,
  updateCommentSchema,
} = require("./comment.validation");

/**
 * @swagger
 * tags:
 *   - name: Comments
 *     description: Task comment management endpoints
 */

/**
 * @swagger
 * /tasks/{id}/comments:
 *   post:
 *     tags: [Comments]
 *     summary: Create a comment on a task
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Task ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             content: This task is currently in progress.
 *     responses:
 *       201:
 *         description: Comment created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Task not found
 */
router.post(
  "/tasks/:id/comments",
  authenticate,
  validate(createCommentSchema),
  commentController.createComment
);

/**
 * @swagger
 * /tasks/{id}/comments:
 *   get:
 *     tags: [Comments]
 *     summary: Get comments for a task
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Task ID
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
 *         description: Comments fetched successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Task not found
 */
router.get(
  "/tasks/:id/comments",
  authenticate,
  validateQuery(commentListQuerySchema, "query"),
  commentController.getTaskComments
);

/**
 * @swagger
 * /comments/{commentId}:
 *   patch:
 *     tags: [Comments]
 *     summary: Update a comment
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             content: Updated comment content.
 *     responses:
 *       200:
 *         description: Comment updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Access denied
 *       404:
 *         description: Comment not found
 */
router.patch(
  "/comments/:commentId",
  authenticate,
  validate(updateCommentSchema),
  commentController.updateComment
);

/**
 * @swagger
 * /comments/{commentId}:
 *   delete:
 *     tags: [Comments]
 *     summary: Delete a comment
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Comment deleted successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Access denied
 *       404:
 *         description: Comment not found
 */
router.delete(
  "/comments/:commentId",
  authenticate,
  commentController.deleteComment
);

module.exports = router;