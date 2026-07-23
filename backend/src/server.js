import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import { ENV } from "./config/env.js";
import { connectDB } from "./config/db.js";

import authRoutes from "./routes/auth.route.js";
import bookRoutes from "./routes/book.route.js";

const app = express();
const port = ENV.PORT;

// Middlewares
app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json());
app.use(morgan("dev"));

// routes
app.get("/health", (req, res) => {
  res.status(200).json({ message: "Backend started" });
});

app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);

// connect DB and listen to ports
connectDB().then(() => {
  app.listen(port, () => {
    console.log("Running on port", port);
  });
});
