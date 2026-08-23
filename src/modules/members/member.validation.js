const { z } = require("zod");

const addMemberSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["org_admin", "member"]).default("member"),
});

const updateMemberRoleSchema = z.object({
  role: z.enum(["org_admin", "member"]),
});

module.exports = {
  addMemberSchema,
  updateMemberRoleSchema,
};