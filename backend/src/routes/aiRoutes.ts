import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { aiService } from "../services/aiService";

const router = Router();
router.use(requireAuth);

const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000),
      })
    )
    .min(1)
    .max(50),
});

router.post(
  "/chat",
  asyncHandler(async (req, res) => {
    const { messages } = chatSchema.parse(req.body);
    const result = await aiService.chat(messages);
    res.json(result);
  })
);

router.get(
  "/status",
  asyncHandler(async (_req, res) => {
    res.json({ live: aiService.isLive() });
  })
);

export default router;
