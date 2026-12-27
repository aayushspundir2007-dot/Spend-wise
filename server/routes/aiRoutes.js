import { Router } from "express";
import auth from "../middleware/auth.js";
import { insights } from "../controllers/aiController.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.use(auth);
router.post("/insights", asyncHandler(insights));
export default router;
