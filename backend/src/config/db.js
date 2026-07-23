import mongoose from "mongoose";
import { ENV } from "./env.js";

export async function connectDB() {
  if (!ENV.MONGO_URI) {
    console.log("Missing keys - Mongo URI");
  }

  try {
    await mongoose.connect(ENV.MONGO_URI);

    console.log("DB connected successfully");
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}
