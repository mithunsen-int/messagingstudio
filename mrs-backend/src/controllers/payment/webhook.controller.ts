import { Request, Response } from "express";
import Stripe from "stripe";
import {
  handleInvoicePaymentFailed,
  handleInvoicePaymentSucceeded,
  handleSessionCompleted,
  handleSubscriptionCancelled,
  handleSubscriptionCreated,
  handleSubscriptionUpdated,
} from "../../services/stripe";

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

/**
 * Handles incoming Stripe webhook events for subscription payments and related events
 * @param req Express Request object containing:
 *            - headers: Stripe signature in 'stripe-signature' header
 *            - body: Raw webhook event payload
 * @param res Express Response object
 * @returns Success response if event is handled, error response if:
 *          - Missing required fields (stripe secret, webhook secret, signature, body)
 *          - Invalid signature
 *          - Unexpected event type
 *          - Event handling fails
 */
export const handleStripeWebhook = async (req: Request, res: Response) => {
  try {
    const signature = req.headers["stripe-signature"] as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET as string;
    let event: Stripe.Event;

    if (!stripe || !webhookSecret || !signature || !req.body) {
      throw new Error("Missing required fields");
    }

    event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);

    switch (event.type) {
      case "invoice.payment_succeeded":
        // Handle success payment
        console.log("Handling 'invoice.payment_succeeded' event");
        handleInvoicePaymentSucceeded(event.data.object);
        break;
      case "invoice.payment_failed":
        // Handle failed payment
        console.log("Handling 'invoice.payment_failed' event");
        await handleInvoicePaymentFailed(event.data.object);
        break;
      case "customer.subscription.created":
        // Handle new subscription
        console.log("Handling 'customer.subscription.created' event");
        await handleSubscriptionCreated(event.data.object);
        break;
      case "customer.subscription.updated":
        // Handle subscription update
        console.log("Handling 'customer.subscription.updated' event");
        await handleSubscriptionUpdated(event.data.object);
        break;
      case "customer.subscription.deleted":
        // Handle subscription cancellation
        console.log("Handling 'customer.subscription.deleted' event");
        await handleSubscriptionCancelled(event.data.object);
        break;

      case "checkout.session.completed": {
        // Handle session completion
        console.log("Handling 'checkout.session.completed' event");
        await handleSessionCompleted(event.data.object);
        break;
      }

      default:
        // Unexpected event type
        console.log(`Unhandled event type: ${event.type}`);
    }

    // Return a 2xx response to acknowledge receipt of the event
    res.status(200).json({ received: true });
  } catch (err: any) {
    console.error("Stripe webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
};
