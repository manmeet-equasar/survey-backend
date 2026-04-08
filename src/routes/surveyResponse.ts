import express from "express";
import { submitResponse } from "../controllers/surveyResponseController.js";
import { submitResponseValidation } from "../middlewares/surveyValidation.js";

const router = express.Router();

router.post("/submit/:surveyId", submitResponseValidation, submitResponse);

export default router;
