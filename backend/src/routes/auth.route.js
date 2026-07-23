import express from "express";
import { protectAuth } from "../middlewares/auth.middleware.js";
import {
  checkAuth,
  loginUser,
  logoutUser,
  signupUser,
} from "../controllers/auth.controller.js";

const router = express.Router();

// PUBLIC ROUTES
router.post("/signup", signupUser);
router.post("/login", loginUser);

// PROTECTE ROUTES
router.use(protectAuth);
router.post("/logout", logoutUser);
router.get("/check", checkAuth);

export default router;
