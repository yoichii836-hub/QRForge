import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { requireAuth } from "../middleware/auth";
import { requireWorkspaceRole, WorkspaceRequest } from "../middleware/workspaceAuth";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { env } from "../config/env";

const router = Router();
router.use(requireAuth);

export const PLAN_FEATURES = {
  FREE: {
    name: "Free",
    price: 0,
    features: ["Basic QR generation", "PNG export", "Basic customization", "Up to 5 QR codes"],
  },
  PRO: {
    name: "Pro",
    price: 15,
    features: ["Dynamic QR", "Full analytics", "Bulk generation", "SVG/PDF export", "Brand kit"],
  },
  BUSINESS: {
    name: "Business",
    price: 49,
    features: ["Team workspaces", "Campaigns", "Advanced analytics", "Role permissions", "Advanced brand controls"],
  },
};

router.get("/plans", (_req, res) => {
  res.json({ plans: PLAN_FEATURES });
});

router.get(
  "/:workspaceId/subscription",
  requireWorkspaceRole("VIEWER"),
  asyncHandler(async (req: WorkspaceRequest, res) => {
    const sub = await prisma.subscription.findUnique({ where: { workspaceId: req.params.workspaceId } });
    res.json({ subscription: sub });
  })
);

/**
 * Stripe-ready checkout stub. If STRIPE_SECRET_KEY is not configured (the
 * default in local/demo mode), this performs a direct plan change with no
 * payment processed, and clearly labels the change as a demo-mode update
 * rather than pretending a real charge occurred. When a real Stripe key is
 * present, this is the integration point to create an actual Stripe
 * Checkout Session and let the webhook (see /api/billing/webhook) confirm
 * the subscription change.
 */
router.post(
  "/:workspaceId/change-plan",
  requireWorkspaceRole("OWNER"),
  asyncHandler(async (req: WorkspaceRequest, res) => {
    const { plan } = z.object({ plan: z.enum(["FREE", "PRO", "BUSINESS"]) }).parse(req.body);

    if (env.STRIPE_SECRET_KEY) {
      // Integration point: create a real Stripe Checkout Session here and
      // return its URL for redirect instead of updating the plan directly.
      throw AppError.badRequest(
        "Stripe is configured but checkout-session creation is not implemented in this build. See docs/BILLING.md."
      );
    }

    await prisma.workspace.update({ where: { id: req.params.workspaceId }, data: { plan } });
    const sub = await prisma.subscription.upsert({
      where: { workspaceId: req.params.workspaceId },
      update: { plan, status: "ACTIVE" },
      create: { workspaceId: req.params.workspaceId, plan, status: "ACTIVE" },
    });

    res.json({ subscription: sub, demoMode: true, message: "Plan updated in demo mode — no payment was processed." });
  })
);

/** Stripe webhook integration point (no-op without a configured secret). */
router.post("/webhook", (req, res) => {
  if (!env.STRIPE_WEBHOOK_SECRET) {
    return res.status(501).json({ message: "Stripe webhook not configured in this environment." });
  }
  // Integration point: verify signature with stripe.webhooks.constructEvent
  // and handle checkout.session.completed / customer.subscription.updated.
  res.json({ received: true });
});

export default router;
