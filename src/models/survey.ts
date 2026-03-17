import mongoose, { Schema, Document, Types } from "mongoose";

export type FieldType =
  | "text"
  | "textarea"
  | "rating"
  | "email"
  | "number"
  | "mcq_single"
  | "mcq_multi"
  | "image";

export type SurveyStatus = "draft" | "published";

export interface IField {
  id: string;
  type: FieldType;
  label: string;
  required: boolean;
  order: number;
  config: Record<string, unknown>;
  logic: Record<string, unknown> | null;
}

export interface ISurvey extends Document {
  userId: Types.ObjectId;
  title: string;
  description?: string;
  fields: IField[];
  status: SurveyStatus;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

const fieldSchema = new Schema<IField>(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      required: true,
      enum: [
        "text",
        "textarea",
        "rating",
        "email",
        "number",
        "mcq_single",
        "mcq_multi",
        "image",
      ],
    },
    label: { type: String, required: true },
    required: { type: Boolean, default: false },
    order: { type: Number, required: true },
    config: {
      type: Schema.Types.Mixed,
      default: {},
    },
    logic: {
      type: Schema.Types.Mixed,
      default: null,
    },
  },
  { _id: false },
);

const surveySchema = new Schema<ISurvey>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    description: { type: String },
    fields: {
      type: [fieldSchema],
      default: [],
      required: false,
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },
    version: { type: Number, default: 1 },
  },
  { timestamps: true },
);

export const Survey = mongoose.model<ISurvey>("Survey", surveySchema);
