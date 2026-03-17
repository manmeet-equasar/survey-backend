import express from "express";
import { register, getUser, signin } from "../controllers/authController.js";
import { protect } from "../middlewares/auth.js";
import {
  validateUserSignup,
  validateUserSignin,
} from "../middlewares/authValidation.js";

const router = express.Router();

router.post("/register", validateUserSignup, register);
router.get("/user", protect, getUser);
router.post("/signin", validateUserSignin, signin);

export default router;
