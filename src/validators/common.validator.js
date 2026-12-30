const { z } = require("zod");

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const objectIdSchema = z
  .string()
  .regex(objectIdRegex, "Invalid identifier format");

const idParamSchema = z.object({
  id: objectIdSchema,
});

const conversationIdParamSchema = z.object({
  conversationId: objectIdSchema,
});

const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

module.exports = {
  objectIdSchema,
  idParamSchema,
  conversationIdParamSchema,
  paginationQuerySchema,
};
