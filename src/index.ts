import express from "express";
import dotenv from "dotenv";
import cors from "cors";
dotenv.config();
import { connectDb } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import cookieParser from "cookie-parser";
import surveyRoutes from "./routes/surveyRoutes.js";
import surveyResponseRoutes from "./routes/surveyResponse.js";
import { protect } from "./middlewares/auth.js";
const app = express();
app.use(express.json());
app.use(
  cors({
    // origin: [
    //   "http://localhost:3000",
    //   "http://localhost:3001",
    //   "http://127.0.0.1:3000",
    // ],
    origin: true, // Allow all origins for development
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/survey", surveyRoutes);
app.use("/api/surveyResponse", surveyResponseRoutes);
connectDb();

app.listen(process.env.PORT || 5000, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});
