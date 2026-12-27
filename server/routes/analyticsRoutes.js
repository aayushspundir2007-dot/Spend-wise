import { Router } from "express";
import auth from "../middleware/auth.js";
import { summary } from "../controllers/analyticsController.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.use(auth);
router.get("/summary", asyncHandler(summary));
export default router;
