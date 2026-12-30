const express = require("express");
const therapistNoteRouter = express.Router();

const {
  createNote,
  getNotes,
  updateNote,
  deleteNote,
} = require("../controllers/therapistNote.Controller");
const { protect } = require("../middleWares/authMiddleware");
const { authorize } = require("../middleWares/roleMiddleware");
const validate = require("../middleWares/validateMiddleware");
const {
  idParamSchema,
  conversationIdParamSchema,
} = require("../validators/common.validator");
const { therapistNoteBodySchema } = require("../validators/api.validator");

therapistNoteRouter.post(
  "/:conversationId",
  protect,
  authorize("therapist", "admin"),
  validate({ params: conversationIdParamSchema, body: therapistNoteBodySchema }),
  createNote
);

therapistNoteRouter.get(
  "/:conversationId",
  protect,
  authorize("therapist", "admin"),
  validate({ params: conversationIdParamSchema }),
  getNotes
);

therapistNoteRouter.put(
  "/:id",
  protect,
  authorize("therapist"),
  validate({ params: idParamSchema, body: therapistNoteBodySchema }),
  updateNote
);

therapistNoteRouter.delete(
  "/:id",
  protect,
  authorize("therapist"),
  validate({ params: idParamSchema }),
  deleteNote
);

module.exports = therapistNoteRouter;
