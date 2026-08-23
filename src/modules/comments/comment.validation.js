const { z } = require("zod");

const createCommentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Comment content is required")
    .max(5000, "Comment cannot exceed 5000 characters"),
});

const commentListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

const updateCommentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Comment content is required")
    .max(5000, "Comment cannot exceed 5000 characters"),
});

module.exports = {
  createCommentSchema,
  commentListQuerySchema,
  updateCommentSchema,
};