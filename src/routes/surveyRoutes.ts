import express from "express";
import {
  createSurvey,
  addField,
  updateFieldConfig,
} from "../controllers/surveyController.js";
import {
  createSurveyValidation,
  addFieldValidation,
  updateFieldConfigValidation,
} from "../middlewares/surveyValidation.js";

const router = express.Router();

router.post("/createSurvey", createSurveyValidation, createSurvey);
router.post("/:surveyId/fields", addFieldValidation, addField);
router.patch(
  "/:surveyId/fields/:fieldId/config",
  updateFieldConfigValidation,
  updateFieldConfig,
);

export default router;
