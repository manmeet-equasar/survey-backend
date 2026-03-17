import { Request, Response } from "express";
import { User } from "../models/user.js";
import { generateToken } from "../utils/token.js";
import bcrypt from "bcrypt";
import { AuthRequest } from "../types.js";

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
    });
    await user.save();
    const token = generateToken(user._id.toString());

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: user,
      token: token,
    });
  } catch (error) {
    res.status(500).json({ message: "Error registering user" });
  }
};
export const getUser = async (req: AuthRequest, res: Response) => {
  try {
    const id = req.user?.id;
    if (!id) {
      return res.status(400).json({ message: "User ID not provided" });
    }
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      success: true,
      user: user,
      message: "User fetched successfully",
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching user" });
  }
};

export const signin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email,
    }).select("+password");

    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    const token = generateToken(user._id.toString());

    res.status(200).json({
      success: true,
      message: "User signed in successfully",
      user: user,
      token: token,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching user" });
  }
};
