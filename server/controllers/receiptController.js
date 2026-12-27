// Receipt parsing. Two endpoints:
//  - POST /api/receipts/parse  : extracts amount/date/merchant from pasted receipt text (always available).
//  - POST /api/receipts/ocr    : runs OCR on an uploaded receipt image when an OpenAI-compatible
//    vision API key is configured; otherwise it responds 503 with a clear message instead of faking a result.

const parseAmount = text => {
  const labelled = text.match(/(?:total|amount|grand total|rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i);
  const source = labelled || text.match(/([\d,]+(?:\.\d{1,2})?)/);
  if (!source) return null;
  const value = Number(source[1].replace(/,/g, ""));
  return Number.isFinite(value) && value > 0 ? value : null;
};

const parseDate = text => {
  const m = text.match(/(\d{2})[\/.-](\d{2})[\/.-](\d{4})/) || text.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  if (m[0].includes("-") && m[1].length === 4) return `${m[1]}-${m[2]}-${m[3]}`;
  return `${m[3]}-${m[2]}-${m[1]}`;
};

export async function parseReceiptText(req, res) {
  const { text } = req.body;
  if (typeof text !== "string" || !text.trim()) return res.status(400).json({ message: "Receipt text is required" });
  const merchant = text.trim().split("\n").map(l => l.trim()).find(l => l.length > 2) || "";
  res.json({
    title: merchant.slice(0, 60) || "Receipt",
    amount: parseAmount(text),
    date: parseDate(text),
    rawLength: text.trim().length
  });
}

export async function ocrReceipt(req, res) {
  const { imageBase64 } = req.body;
  if (!imageBase64 || typeof imageBase64 !== "string" || imageBase64.length < 100)
    return res.status(400).json({ message: "imageBase64 is required" });
  if (!process.env.AI_API_KEY)
    return res.status(503).json({ message: "OCR is not configured. Set AI_API_KEY to enable image recognition, or paste receipt text via /api/receipts/parse." });
  const dataUrl = imageBase64.startsWith("data:") ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`;
  try {
    const base = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
    const response = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.AI_API_KEY}` },
      body: JSON.stringify({
        model: process.env.AI_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: "Extract structured fields from this receipt image. Reply with strict JSON only: {\"title\":string,\"amount\":number,\"date\":\"YYYY-MM-DD\"}. title is the merchant name." },
          { role: "user", content: [{ type: "text", text: "Extract the receipt fields." }, { type: "image_url", image_url: { url: dataUrl } }] }
        ],
        temperature: 0
      })
    });
    if (!response.ok) throw new Error("AI provider request failed");
    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content || "{}";
    const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
    res.json({ source: "ai", title: parsed.title || "Receipt", amount: Number(parsed.amount) || null, date: parsed.date || null });
  } catch (err) {
    console.error("OCR error:", err.message);
    res.status(502).json({ message: "OCR provider failed. Use /api/receipts/parse with receipt text instead." });
  }
}
