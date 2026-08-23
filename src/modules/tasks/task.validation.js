const { z } = require("zod");

const taskStatusValues = [
  "todo",
  "in_progress",
  "review",
  "done",
];

const taskPriorityValues = [
  "low",
  "medium",
  "high",
  "urgent",
];

const createTaskSchema = z.object({
  projectId: z.string().uuid("Invalid project ID"),

  title: z
    .string()
    .trim()
    .min(2, "Task title must be at least 2 characters")
    .max(255, "Task title must not exceed 255 characters"),

  description: z
    .string()
    .trim()
    .max(5000, "Description must not exceed 5000 characters")
    .optional(),

  status: z
    .enum(taskStatusValues)
    .optional()
    .default("todo"),

  priority: z
    .enum(taskPriorityValues)
    .optional()
    .default("medium"),

  dueDate: z
    .string()
    .date("Due date must be a valid date in YYYY-MM-DD format")
    .optional(),

  search: z
    .string()
    .trim()
    .min(1)
    .max(255)
    .optional(),
});

const taskListQuerySchema = z.object({
  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(20),

  projectId: z
    .string()
    .uuid("Invalid project ID")
    .optional(),

  status: z
    .enum(taskStatusValues)
    .optional(),

  priority: z
    .enum(taskPriorityValues)
    .optional(),

  assigneeId: z
    .string()
    .uuid("Invalid assignee ID")
    .optional(),

  search: z
    .string()
    .trim()
    .min(1)
    .max(255)
    .optional(),

  dueDateFrom: z
    .string()
    .date("dueDateFrom must be in YYYY-MM-DD format")
    .optional(),

  dueDateTo: z
    .string()
    .date("dueDateTo must be in YYYY-MM-DD format")
    .optional(),
});

const updateTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Task title must be at least 2 characters")
      .max(255, "Task title must not exceed 255 characters")
      .optional(),

    description: z
      .string()
      .trim()
      .max(5000, "Description must not exceed 5000 characters")
      .nullable()
      .optional(),

    status: z
      .enum(taskStatusValues)
      .optional(),

    priority: z
      .enum(taskPriorityValues)
      .optional(),

    dueDate: z
      .string()
      .date("Due date must be a valid date in YYYY-MM-DD format")
      .nullable()
      .optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided",
    }
  );

const assignTaskSchema = z.object({
  userId: z.string().uuid("Invalid user ID"),
});

module.exports = {
  createTaskSchema,
  taskListQuerySchema,
  updateTaskSchema,
  assignTaskSchema,
};