# Billing & Stripe Integration

QRForge ships with a **Stripe-ready billing architecture** but does not process real payments out of the box, per the project requirements ("do not create fake payment functionality").

## Current behavior (demo mode)

- `backend/src/routes/billingRoutes.ts` exposes:
  - `GET /api/billing/plans` — returns Free / Pro / Business plan definitions
  - `GET /api/billing/:workspaceId/subscription` — current subscription
  - `POST /api/billing/:workspaceId/change-plan` — **demo mode**: directly updates the workspace's plan in the database with no payment processed. The response includes `demoMode: true` and a message clarifying no charge occurred.
  - `POST /api/billing/webhook` — stub endpoint, returns 501 unless `STRIPE_WEBHOOK_SECRET` is set.

## Wiring up real Stripe payments

1. Install the Stripe SDK in `backend`: `npm install stripe`
2. Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in `backend/.env`
3. In `billingRoutes.ts`, replace the `if (env.STRIPE_SECRET_KEY)` branch in `POST /:workspaceId/change-plan` with real Stripe Checkout Session creation:

   ```ts
   const session = await stripe.checkout.sessions.create({
     mode: "subscription",
     line_items: [{ price: PRICE_ID_FOR_PLAN[plan], quantity: 1 }],
     success_url: `${env.APP_URL}/app/settings?billing=success`,
     cancel_url: `${env.APP_URL}/app/settings?billing=cancelled`,
     client_reference_id: workspaceId,
   });
   return res.json({ checkoutUrl: session.url });
   ```

4. Implement `POST /api/billing/webhook` to verify the Stripe signature (`stripe.webhooks.constructEvent`) and handle `checkout.session.completed` / `customer.subscription.updated` / `customer.subscription.deleted` events, updating the `Subscription` and `Workspace.plan` rows accordingly.
5. Update the frontend `SettingsPage.tsx` "Switch to plan" button to redirect to `checkoutUrl` instead of assuming an immediate plan change.

The database schema (`Subscription` model in `schema.prisma`) already has `stripeCustomerId` and `stripeSubscriptionId` fields ready for this integration.
