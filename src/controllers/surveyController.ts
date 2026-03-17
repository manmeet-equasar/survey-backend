import { Request, Response } from "express";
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

export const addField = async (req: AuthRequest, res: Response) => {
  try {
    const { surveyId } = req.params;
    const { type, label, required = false, config = {}, logic = null } = req.body;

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

    const newField = {
      id: new mongoose.Types.ObjectId().toString(),
      type: type as FieldType,
      label,
      required,
      order: survey.fields.length,
      config,
      logic,
    };

    survey.fields.push(newField);
    await survey.save();

    return res.status(201).json({
      success: true,
      data: newField,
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
