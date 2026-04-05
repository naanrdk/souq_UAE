import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Stripe from "stripe";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2025-02-24-preview",
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Stripe Webhook needs raw body
  app.post(
    "/api/payments/webhook/stripe",
    express.raw({ type: "application/json" }),
    async (req, res) => {
      const sig = req.headers["stripe-signature"] as string;
      let event;

      try {
        event = stripe.webhooks.constructEvent(
          req.body,
          sig!,
          process.env.STRIPE_WEBHOOK_SECRET!
        );
      } catch (err: any) {
        return res.status(400).send(`Webhook Error: ${err.message}`);
      }

      // Handle the event
      switch (event.type) {
        case "checkout.session.completed":
          const session = event.data.object as Stripe.Checkout.Session;
          // Update payment status in Firestore (via Admin SDK or API)
          console.log("Payment succeeded for session:", session.id);
          break;
        default:
          console.log(`Unhandled event type ${event.type}`);
      }

      res.json({ received: true });
    }
  );

  app.use(express.json());

  // API Routes
  app.post("/api/payments/create-checkout-session", async (req, res) => {
    const { planId, listingId, userId, gateway, amount, successUrl, cancelUrl } = req.body;

    if (gateway === "stripe") {
      try {
        const session = await stripe.checkout.sessions.create({
          payment_method_types: ["card"],
          line_items: [
            {
              price_data: {
                currency: "aed",
                product_data: {
                  name: `Promotion for Listing ${listingId}`,
                },
                unit_amount: Math.round(amount * 100), // in fils
              },
              quantity: 1,
            },
          ],
          mode: "payment",
          success_url: successUrl,
          cancel_url: cancelUrl,
          metadata: {
            planId,
            listingId,
            userId,
          },
        });

        res.json({ url: session.url });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    } else if (gateway === "telr") {
      // Telr Integration
      try {
        const telrPayload = {
          ivp_method: "create",
          ivp_store: process.env.TELR_STORE_ID,
          ivp_authkey: process.env.TELR_AUTH_KEY,
          ivp_cart: listingId,
          ivp_test: "1",
          ivp_amount: amount,
          ivp_currency: "AED",
          ivp_desc: `Promotion for Listing ${listingId}`,
          return_auth: successUrl,
          return_can: cancelUrl,
          return_decl: cancelUrl,
        };

        const response = await axios.post("https://secure.telr.com/gateway/order.json", telrPayload);
        res.json({ url: response.data.order.url });
      } catch (error: any) {
        res.status(500).json({ error: error.message });
      }
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
