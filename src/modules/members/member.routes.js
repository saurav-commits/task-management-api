const express = require("express");

const memberController = require("./member.controller");
const authenticate = require("../../middleware/authenticate");
const validate = require("../../middleware/validate");
const requireOrgAdmin = require("../../middleware/requireOrgAdmin");

const {
  addMemberSchema,
  updateMemberRoleSchema,
} = require("./member.validation");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Members
 *     description: Organization member management endpoints
 */

/**
 * @swagger
 * /members:
 *   get:
 *     tags: [Members]
 *     summary: Get organization members
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Organization members fetched successfully
 *       401:
 *         description: Authentication required
 */
router.get(
  "/members",
  authenticate,
  memberController.getMembers
);

/**
 * @swagger
 * /members:
 *   post:
 *     tags: [Members]
 *     summary: Add a member to the organization
 *     description: Requires org_admin privileges.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             name: New Member
 *             email: member@example.com
 *             password: Password123!
 *             role: member
 *     responses:
 *       201:
 *         description: Member added successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Only organization administrators can add members
 *       409:
 *         description: User already exists or is already a member
 */
router.post(
  "/members",
  authenticate,
  requireOrgAdmin,
  validate(addMemberSchema),
  memberController.addMember
);

/**
 * @swagger
 * /members/{userId}/role:
 *   patch:
 *     tags: [Members]
 *     summary: Update a member role
 *     description: Requires org_admin privileges.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             role: org_admin
 *     responses:
 *       200:
 *         description: Member role updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Only organization administrators can update roles
 *       404:
 *         description: Member not found
 */
router.patch(
  "/members/:userId/role",
  authenticate,
  requireOrgAdmin,
  validate(updateMemberRoleSchema),
  memberController.updateMemberRole
);

/**
 * @swagger
 * /members/{userId}:
 *   delete:
 *     tags: [Members]
 *     summary: Remove a member from the organization
 *     description: Requires org_admin privileges.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Member removed successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Only organization administrators can remove members
 *       404:
 *         description: Member not found
 */
router.delete(
  "/members/:userId",
  authenticate,
  requireOrgAdmin,
  memberController.removeMember
);

module.exports = router;