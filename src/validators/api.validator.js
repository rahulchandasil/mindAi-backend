const { z } = require("zod");
const { objectIdSchema } = require("./common.validator");

const chatMessageBodySchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Message content cannot be empty")
    .max(4000, "Message content cannot exceed 4000 characters"),
});

const createMessageBodySchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Message content cannot be empty")
    .max(4000, "Message content cannot exceed 4000 characters"),
});

const updateAlertStatusBodySchema = z.object({
  status: z.enum(["pending", "reviewed", "resolved"]),
});

const assignTherapistBodySchema = z.object({
  therapistId: objectIdSchema,
});

const alertQuerySchema = z.object({
  status: z.enum(["pending", "reviewed", "resolved"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const updateUserRoleBodySchema = z.object({
  role: z.enum(["user", "therapist", "admin"]),
});

const therapistNoteBodySchema = z.object({
  note: z
    .string()
    .trim()
    .min(1, "Note cannot be empty")
    .max(5000, "Note cannot exceed 5000 characters"),
});

const messagePaginationQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  before: z.string().datetime().optional(),
});

module.exports = {
  chatMessageBodySchema,
  createMessageBodySchema,
  updateAlertStatusBodySchema,
  assignTherapistBodySchema,
  alertQuerySchema,
  updateUserRoleBodySchema,
  therapistNoteBodySchema,
  messagePaginationQuerySchema,
};
