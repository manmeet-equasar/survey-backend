import mongoose, { Schema, Document, Types } from "mongoose";

export interface IAnswer {
  fieldId: string;
  value: string | number | string[] | null;
}

export interface ISurveyResponse extends Document {
  surveyId: Types.ObjectId;
  respondedBy?: Types.ObjectId | null; // optional if logged-in user
  answers: IAnswer[];
  meta?: {
    ip?: string;
    userAgent?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const answerSchema = new Schema<IAnswer>(
  {
    fieldId: { type: String, required: true },
    value: { type: Schema.Types.Mixed, default: null },
  },
  { _id: false },
);

const surveyResponseSchema = new Schema<ISurveyResponse>(
  {
    surveyId: {
      type: Schema.Types.ObjectId,
      ref: "Survey",
      required: true,
      index: true,
    },
    respondedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    answers: {
      type: [answerSchema],
      default: [],
      required: true,
    },
    meta: {
      ip: { type: String },
      userAgent: { type: String },
    },
  },
  { timestamps: true },
);

export const SurveyResponse = mongoose.model<ISurveyResponse>(
  "SurveyResponse",
  surveyResponseSchema,
);
