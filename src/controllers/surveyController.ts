import { Response, Request } from "express";
import { Survey, FieldType } from "../models/survey.js";
import { AuthRequest } from "../types.js";
import mongoose from "mongoose";

export const createSurvey = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description } = req.body;

    const survey = await Survey.create({
      userId: req.user?.id, // from auth middleware
      title,
      description,
      fields: [],
      status: "draft",
    });

    return res.status(201).json({
      success: true,
      data: survey,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteSurvey = async (req: AuthRequest, res: Response) => {
  try {
    const { surveyId } = req.params;

    const survey = await Survey.findOneAndDelete({
      _id: surveyId,
      userId: req.user?.id,
    });

    if (!survey) {
      return res.status(404).json({
        success: false,
        message: "Survey not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Survey deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const updateSurvey = async (req: AuthRequest, res: Response) => {
  try {
    const { surveyId } = req.params;
    const { title, description, status } = req.body;

    const survey = await Survey.findOneAndUpdate(
      { _id: surveyId, userId: req.user?.id },
      { title, description, status },
      { new: true },
    );

    if (!survey) {
      return res.status(404).json({
        success: false,
        message: "Survey not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: survey,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const addField = async (req: AuthRequest, res: Response) => {
  try {
    const { surveyId } = req.params;
    const { fields } = req.body;

    const survey = await Survey.findOne({
      _id: surveyId,
      userId: req.user?.id,
    });

    if (!survey) {
      return res.status(404).json({
        success: false,
        message: "Survey not found",
      });
    }

    const newFields = fields.map(
      (
        field: {
          type: FieldType;
          label: string;
          required?: boolean;
          config?: object;
          logic?: object | null;
        },
        index: number,
      ) => ({
        id: new mongoose.Types.ObjectId().toString(),
        type: field.type,
        label: field.label,
        required: field.required ?? false,
        order: survey.fields.length + index,
        config: field.config ?? {},
        logic: field.logic ?? null,
      }),
    );

    survey.fields.push(...newFields);
    await survey.save();

    return res.status(201).json({
      success: true,
      data: newFields,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const updateFieldConfig = async (req: AuthRequest, res: Response) => {
  try {
    const { surveyId, fieldId } = req.params;
    const { config } = req.body;

    const survey = await Survey.findOne({
      _id: surveyId,
      userId: req.user?.id,
    });

    if (!survey) {
      return res.status(404).json({
        success: false,
        message: "Survey not found",
      });
    }

    const fieldIndex = survey.fields.findIndex((f) => f.id === fieldId);

    if (fieldIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Field not found",
      });
    }

    survey.fields[fieldIndex].config = {
      ...survey.fields[fieldIndex].config,
      ...config,
    };

    await survey.save();

    return res.status(200).json({
      success: true,
      data: survey.fields[fieldIndex],
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getAllSurveys = async (req: AuthRequest, res: Response) => {
  try {
    const surveys = await Survey.find({ userId: req.user?.id });

    return res.status(200).json({
      success: true,
      data: surveys,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getSurvey = async (req: AuthRequest, res: Response) => {
  try {
    const { surveyId } = req.params;

    if (!surveyId) {
      return res.status(400).json({
        success: false,
        message: "Invalid survey ID format",
      });
    }

    const survey = await Survey.findOne({
      _id: surveyId,
      status: "published",
      //userId: req.user?.id,
    });

    if (!survey) {
      return res.status(404).json({
        success: false,
        message: "Survey not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: survey,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getSurveySchema = async (req: Request, res: Response) => {
  try {
    const { surveyId } = req.params;

    if (!surveyId) {
      return res.status(400).json({
        success: false,
        message: "Invalid survey ID format",
      });
    }

    const survey = await Survey.findOne({
      _id: surveyId,
    }).select("-userId -__v");

    if (!survey) {
      return res.status(404).json({
        success: false,
        message: "Survey not found or not published",
      });
    }

    const sortedFields = [...survey.fields].sort((a, b) => a.order - b.order);

    const schema = {
      id: survey._id,
      title: survey.title,
      description: survey.description || null,
      fields: sortedFields.map((field) => ({
        id: field.id,
        type: field.type,
        label: field.label,
        required: field.required,
        config: field.config,
        logic: field.logic,
      })),
      metadata: {
        totalFields: sortedFields.length,
        createdAt: survey.createdAt,
        updatedAt: survey.updatedAt,
      },
    };

    return res.status(200).json({
      success: true,
      data: schema,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
