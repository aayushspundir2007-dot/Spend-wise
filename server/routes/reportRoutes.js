import { Router } from "express";
import auth from "../middleware/auth.js";
import { monthlyReport, exportReport } from "../controllers/reportController.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.use(auth);
router.get("/monthly", asyncHandler(monthlyReport));
router.get("/export", asyncHandler(exportReport));
export default router;
