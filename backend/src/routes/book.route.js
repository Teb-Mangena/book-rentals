import express from "express";
import { protectAuth } from "../middlewares/auth.middleware.js";
import {
  rentBook,
  getBooks,
  getBook,
  createBook,
} from "../controllers/book.controller.js";

const router = express.Router();

// PROTECTE ROUTES
router.get("/", getBooks);
router.post("/", protectAuth, createBook);

router.get("/:id", getBook);
router.post("/:id", protectAuth, rentBook);

export default router;
