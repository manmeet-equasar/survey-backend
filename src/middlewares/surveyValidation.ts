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
  "description",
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
  const { fields } = req.body;
  const errors: string[] = [];

  if (!fields || !Array.isArray(fields) || fields.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Fields array is required and must not be empty",
    });
  }

  fields.forEach((field, index) => {
    if (!field.type || !VALID_FIELD_TYPES.includes(field.type)) {
      errors.push(
        `Field ${index + 1}: Invalid field type. Must be one of: ${VALID_FIELD_TYPES.join(", ")}`,
      );
    }

    if (
      !field.label ||
      typeof field.label !== "string" ||
      field.label.trim().length === 0
    ) {
      errors.push(`Field ${index + 1}: Label is required`);
    }
  });

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join(", "),
    });
  }

  next();
};

export const updateSurveyValidation = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { title, description, status } = req.body;
  const errors: string[] = [];

  // title validation
  if (title !== undefined) {
    if (typeof title !== "string" || title.trim().length === 0) {
      errors.push("Title must be a non-empty string");
    }
  }

  // description validation
  if (description !== undefined) {
    if (typeof description !== "string") {
      errors.push("Description must be a string");
    }
  }

  // status validation
  if (status !== undefined) {
    if (!["draft", "published"].includes(status)) {
      errors.push("Status must be either 'draft' or 'published'");
    }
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

export const submitResponseValidation = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const surveyId = req.params.surveyId as string;
  const { answers } = req.body;
  const errors: string[] = [];

  // Validate surveyId format
  if (!surveyId || !/^[a-fA-F0-9]{24}$/.test(surveyId)) {
    errors.push("Invalid survey ID format");
  }

  // Validate answers array
  if (!answers || !Array.isArray(answers)) {
    errors.push("Answers must be an array");
  } else if (answers.length === 0) {
    errors.push("Answers array cannot be empty");
  } else {
    answers.forEach((answer, index) => {
      if (!answer.fieldId || typeof answer.fieldId !== "string") {
        errors.push(
          `Answer ${index + 1}: fieldId is required and must be a string`,
        );
      }
      if (answer.value === undefined) {
        errors.push(`Answer ${index + 1}: value is required`);
      }
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join(", "),
    });
  }

  next();
};
