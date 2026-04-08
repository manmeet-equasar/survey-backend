import { Request, Response } from "express";
import mongoose from "mongoose";
import { Survey } from "../models/survey.js";
import { SurveyResponse, IAnswer } from "../models/surveyResponse.js";

export const submitResponse = async (
  req: Request<{ surveyId: string }>,
  res: Response,
) => {
  try {
    const { surveyId } = req.params;
    const { answers, respondedBy, orderId } = req.body as {
      answers: IAnswer[];
      respondedBy?: string;
      orderId?: string;
    };

    // Check if survey exists and is published
    const survey = await Survey.findOne({
      _id: surveyId,
      status: "published",
    });

    if (!survey) {
      return res.status(404).json({
        success: false,
        message: "Survey not found or not published",
      });
    }

    // Validate required fields are answered
    const requiredFields = survey.fields.filter((f) => f.required);
    const answeredFieldIds = answers.map((a) => a.fieldId);

    const missingRequired = requiredFields.filter(
      (f) => !answeredFieldIds.includes(f.id),
    );

    if (missingRequired.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
        missingFields: missingRequired.map((f) => ({
          id: f.id,
          label: f.label,
        })),
      });
    }

    // Validate all fieldIds exist in the survey
    const validFieldIds = survey.fields.map((f) => f.id);
    const invalidAnswers = answers.filter(
      (a) => !validFieldIds.includes(a.fieldId),
    );

    if (invalidAnswers.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid field IDs in answers",
        invalidFieldIds: invalidAnswers.map((a) => a.fieldId),
      });
    }

    const surveyResponse = new SurveyResponse({
      surveyId: new mongoose.Types.ObjectId(surveyId),
      respondedBy: respondedBy
        ? new mongoose.Types.ObjectId(respondedBy)
        : null,
      orderId: orderId ? new mongoose.Types.ObjectId(orderId) : null,
      answers,
      meta: {
        ip: req.ip,
        userAgent: req.get("User-Agent"),
      },
    });

    await surveyResponse.save();

    return res.status(201).json({
      success: true,
      data: {
        id: surveyResponse._id,
        surveyId: surveyResponse.surveyId,
        submittedAt: surveyResponse.createdAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
