import { Router } from "express";
import auth from "../middleware/auth.js";
import { parseReceiptText, ocrReceipt } from "../controllers/receiptController.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.use(auth);
router.post("/parse", asyncHandler(parseReceiptText));
router.post("/ocr", asyncHandler(ocrReceipt));
export default router;
