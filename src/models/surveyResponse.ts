import mongoose, { Schema, Document, Types } from "mongoose";

export interface IAnswer {
  fieldId: string;
  value: Schema.Types.Mixed;
  itemId?: Schema.Types.ObjectId;
}

export interface ISurveyResponse extends Document {
  surveyId: Types.ObjectId;
  respondedBy?: Types.ObjectId | null; // optional if logged-in user
  answers: IAnswer[];
  meta?: {
    ip?: string;
    userAgent?: string;
  };
  orderId?: Types.ObjectId; // optional, for e-commerce integration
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
    orderId: {
      type: Schema.Types.ObjectId,
      index: true,
    },
  },
  { timestamps: true },
);

export const SurveyResponse = mongoose.model<ISurveyResponse>(
  "SurveyResponse",
  surveyResponseSchema,
);
