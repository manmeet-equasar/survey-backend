import { Request, Response, NextFunction } from "express";

const VALID_FIELD_TYPES = [
  "text",
  "textarea",
  "rating",
  "email",
  "number",
  "mcq_single",
  "mcq_multi",
  "image",
];

export const createSurveyValidation = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { title } = req.body;

  if (!title || typeof title !== "string" || title.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: "Title is required",
    });
  }

  next();
};

export const addFieldValidation = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { type, label } = req.body;
  const errors: string[] = [];

  if (!type || !VALID_FIELD_TYPES.includes(type)) {
    errors.push(
      `Invalid field type. Must be one of: ${VALID_FIELD_TYPES.join(", ")}`,
    );
  }

  if (!label || typeof label !== "string" || label.trim().length === 0) {
    errors.push("Label is required");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join(", "),
    });
  }

  next();
};

export const updateFieldConfigValidation = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { config } = req.body;

  if (!config || typeof config !== "object" || Array.isArray(config)) {
    return res.status(400).json({
      success: false,
      message: "Config must be an object",
    });
  }

  next();
};
