import { Router } from "express";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { notificationService } from "../services/notificationService";

const router = Router();
router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (req: AuthedRequest, res) => {
    const [notifications, unreadCount] = await Promise.all([
      notificationService.list(req.user!.userId),
      notificationService.unreadCount(req.user!.userId),
    ]);
    res.json({ notifications, unreadCount });
  })
);

router.post(
  "/:id/read",
  asyncHandler(async (req: AuthedRequest, res) => {
    await notificationService.markRead(req.user!.userId, req.params.id);
    res.json({ success: true });
  })
);

router.post(
  "/read-all",
  asyncHandler(async (req: AuthedRequest, res) => {
    await notificationService.markAllRead(req.user!.userId);
    res.json({ success: true });
  })
);

export default router;
