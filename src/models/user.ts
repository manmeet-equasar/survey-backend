import mongoose, { Schema, Document, mongo } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
}

const userSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    password: { type: String, required: true, select: false },
  },
  { timestamps: true },
);

export const User = mongoose.model<IUser>("User", userSchema);
