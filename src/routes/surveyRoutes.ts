import express from "express";
import {
  createSurvey,
  addField,
  updateFieldConfig,
  getAllSurveys,
  updateSurvey,
  getSurveySchema,
  getSurvey,
  deleteSurvey,
} from "../controllers/surveyController.js";
import {
  createSurveyValidation,
  addFieldValidation,
  updateFieldConfigValidation,
  updateSurveyValidation,
} from "../middlewares/surveyValidation.js";
import { protect } from "../middlewares/auth.js";

const router = express.Router();

router.post("/createSurvey", protect, createSurveyValidation, createSurvey);
router.patch(
  "/updateSurvey/:surveyId",
  protect,
  updateSurveyValidation,
  updateSurvey,
);
router.get("/getAllSurveys", protect, getAllSurveys);
router.get("/:surveyId", protect, getSurvey);
router.delete("/deleteSurvey/:surveyId", protect, deleteSurvey);
router.post("/:surveyId/fields", protect, addFieldValidation, addField);
router.patch(
  "/:surveyId/fields/:fieldId/config",
  protect,
  updateFieldConfigValidation,
  updateFieldConfig,
);

router.get("/:surveyId/schema", getSurveySchema);

export default router;
