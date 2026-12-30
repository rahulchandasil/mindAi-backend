const formatZodIssues = (issues = []) =>
  issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));

/**
 * Supports either:
 *   validate(zodSchema)                     -> validates req.body
 *   validate({ body, params, query })       -> validates each specified request part
 */
const validate = (schemaOrMap) => {
  const isBareSchema =
    schemaOrMap && typeof schemaOrMap.safeParse === "function";

  return (req, res, next) => {
    const targets = isBareSchema
      ? [{ key: "body", schema: schemaOrMap }]
      : [
          { key: "body", schema: schemaOrMap.body },
          { key: "params", schema: schemaOrMap.params },
          { key: "query", schema: schemaOrMap.query },
        ].filter((t) => Boolean(t.schema));

    const allErrors = [];

    for (const { key, schema } of targets) {
      const result = schema.safeParse(req[key]);
      if (!result.success) {
        allErrors.push(...formatZodIssues(result.error.issues));
      } else {
        req[key] = result.data;
      }
    }

    if (allErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: allErrors,
      });
    }

    next();
  };
};

module.exports = validate;
