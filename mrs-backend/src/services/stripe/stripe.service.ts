import Stripe from "stripe";
import { Subscription } from "../../models/Subscription";
import { Invoice } from "../../models/Invoice";
import { User } from "../../models/userModel";
import { Wallet, WalletTransaction } from "../../models/Wallet";
import { broadcastPaymentEvents } from "../../lib/websocketServer";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

/**
 * Handles the completion of a checkout session by updating the subscription with the user ID
 * @param session Stripe Checkout.Session object containing session details
 * @returns Promise that resolves when the session is processed
 */
export const handleSessionCompleted = async (
  session: Stripe.Checkout.Session
) => {
  try {
    const { customer, subscription, client_reference_id } = session;
    // If the session is for subscription, create a new subscription if it doesn't exist, otherwise update the user id
    if (subscription) {
      // If the subscription already exists, update the user id
      const existingSubscription = await Subscription.findOne({
        subscriptionId: subscription,
        customerId: customer,
      });
      if (existingSubscription) {
        // Subscription is already created by 'customer.subscription.created' event and we are updating the user id
        existingSubscription.userId = client_reference_id;
        await existingSubscription.save();
        return;
      }
      // If the subscription doesn't exist, create a new subscription with the user id
      const _data = {
        userId: client_reference_id,
        customerId: customer,
        subscriptionId: subscription,
      };
      const subscribe = new Subscription(_data);
      await subscribe.save();

      await mergeDuplicateSubscriptions(subscription as string);

      if (existingSubscription) {
        // Broadcast the subscription updated event
        broadcastPaymentEvents("subscription_updated", {
          id: existingSubscription.userId,
        });
      }
    } else {
      // If the session is for wallet, handle the wallet payment
      await handleWalletPayment(session);
    }
  } catch (error) {
    console.error("Error handling session completed:", error);
  }
};

/**
 * Handles the creation of a subscription by inserting or updating the subscription record
 * @param sub Stripe Subscription object containing subscription details
 * @returns Promise that resolves when the subscription is processed
 */
export const handleSubscriptionCreated = async (sub: Stripe.Subscription) => {
  try {
    const userId = await insertOrUpdateSubscription(sub);
    await mergeDuplicateSubscriptions(sub.id);

    if (userId) {
      // Broadcast the subscription updated event
      broadcastPaymentEvents("subscription_updated", {
        id: userId,
      });
    }
  } catch (error) {
    console.error("Error handling subscription created:", error);
  }
};

/**
 * Handles the cancellation of a subscription by updating the subscription status
 * @param sub Stripe Subscription object containing subscription details
 * @returns Promise that resolves when the subscription is processed
 */
export const handleSubscriptionCancelled = async (sub: Stripe.Subscription) => {
  try {
    const { id, customer } = sub;
    console.log("Subscription cancelled:", sub.id);

    const existingSubscription = await Subscription.findOne({
      subscriptionId: id,
      customerId: customer,
    });
    if (!existingSubscription) {
      throw new Error("Subscription not found!");
    }

    existingSubscription.status = "Cancelled";
    await existingSubscription.save();

    // Broadcast the subscription updated event
    broadcastPaymentEvents("subscription_updated", {
      id: existingSubscription.userId,
    });
  } catch (error) {
    console.error("Error handling subscription cancelled:", error);
  }
};

/**
 * Handles the update of a subscription by inserting or updating the subscription record
 * @param sub Stripe Subscription object containing subscription details
 * @returns Promise that resolves when the subscription is processed
 */
export const handleSubscriptionUpdated = async (sub: Stripe.Subscription) => {
  try {
    const userId = await insertOrUpdateSubscription(sub);
    if (userId) {
      // Broadcast the subscription updated event
      broadcastPaymentEvents("subscription_updated", {
        id: userId,
      });
    }
  } catch (error) {
    console.error("Error handling subscription updated:", error);
  }
};

/**
 * For subscription payment, handles the successful payment of an invoice and updating the invoice record in the database
 * @param invoice Stripe Invoice object containing invoice details
 * @returns Promise that resolves when the invoice is processed
 */
export const handleInvoicePaymentSucceeded = async (
  invoice: Stripe.Invoice
) => {
  try {
    const {
      id,
      parent,
      customer,
      invoice_pdf,
      hosted_invoice_url,
      status,
      total,
      currency,
      created,
    } = invoice;

    const existingSubscription = await Subscription.findOne({
      subscriptionId: parent?.subscription_details?.subscription,
      customerId: customer,
    });

    if (!existingSubscription) {
      throw new Error("Subscription not found!");
    }

    const user = await User.findOne({ _id: existingSubscription.userId });
    if (!user) {
      throw new Error("User not found!");
    }

    const invoiceObj = new Invoice({
      invoiceId: id,
      user: user,
      subscriptionId: existingSubscription.subscriptionId,
      amount: total / 100,
      currency: currency,
      date: created,
      invoicePdf: invoice_pdf,
      invoiceUrl: hosted_invoice_url,
      status: status === "paid" ? "Paid" : "Unpaid",
    });
    await invoiceObj.save();
    console.log(`Invoice created successfully. Invoice ID: ${id}`);
  } catch (error) {
    console.error("Error handling invoice payment succeeded:", error);
  }
};

/**
 * Handles the failed payment of an invoice by updating the invoice status
 * @param invoice Stripe Invoice object containing invoice details
 * @returns Promise that resolves when the invoice is processed
 */
export const handleInvoicePaymentFailed = async (invoice: Stripe.Invoice) => {
  console.log("Subscription payment failed for:", invoice);
};

/**
 * Inserts or updates a subscription record in the database
 * @param subscription Stripe Subscription object containing subscription details
 * @returns Promise that resolves when the subscription is processed, returns userId if the subscription is updated, null if the subscription is created or there is an error
 */
const insertOrUpdateSubscription = async (
  subscription: Stripe.Subscription
): Promise<string | null> => {
  let returnValue = null;
  try {
    const { id, items, customer, cancel_at_period_end } = subscription;

    // Find existing subscription
    const existingSubscription = await Subscription.findOne({
      subscriptionId: id,
      customerId: customer,
    });

    // Prepare subscription data
    const subscriptionData = {
      customerId: customer,
      subscriptionId: id,
      plan: {
        ...items.data[0].plan,
        amount: items.data[0].plan?.amount
          ? items.data[0].plan?.amount / 100
          : 0,
        amount_decimal: items.data[0].plan?.amount_decimal
          ? parseFloat(items.data[0].plan?.amount_decimal) / 100
          : "0",
        features: "",
        seats: "",
        imageUrl: "",
      },
      status: "Active",
      start: items.data[0].current_period_start,
      end: items.data[0].current_period_end,
    };

    // Get product details if plan exists
    if (items.data[0].plan?.product) {
      const product = await stripe.products.retrieve(
        items.data[0].plan.product as string
      );

      // Add product metadata
      subscriptionData.plan = {
        ...items.data[0].plan,
        amount: items.data[0].plan?.amount
          ? items.data[0].plan?.amount / 100
          : 0,
        amount_decimal: items.data[0].plan?.amount_decimal
          ? parseFloat(items.data[0].plan?.amount_decimal) / 100
          : "0",
        features: product.metadata.features,
        seats: product.metadata.seats,
        imageUrl: product.images[0],
      };
    }

    if (existingSubscription) {
      if (cancel_at_period_end) {
        existingSubscription.status = "Paused";
      }
      // Update existing subscription
      Object.assign(existingSubscription, subscriptionData);
      await existingSubscription.save();
      returnValue = existingSubscription.userId;
    } else {
      // Create new subscription
      const newSubscription = new Subscription(subscriptionData);
      await newSubscription.save();
    }

    console.log("Subscription saved successfully.");
  } catch (error) {
    console.error("Error inserting or updating subscription:", error);
  } finally {
    return returnValue;
  }
};

/**
 * Merges duplicate subscription records for the same subscription ID
 * @param subscriptionId Stripe subscription ID to check for duplicates
 * @returns Promise that resolves when the duplicates are merged
 */
const mergeDuplicateSubscriptions = async (subscriptionId: string) => {
  const existingSubscription = await Subscription.find({
    subscriptionId: subscriptionId,
  });
  if (existingSubscription.length > 1) {
    // Find subscription with userId
    const subscriptionWithUser = existingSubscription.find(
      (sub: any) => sub.userId
    );
    const subscriptionWithoutUser = existingSubscription.find(
      (sub: any) => !sub.userId
    );

    if (subscriptionWithUser && subscriptionWithoutUser) {
      // Copy userId to subscription without user
      subscriptionWithoutUser.userId = subscriptionWithUser.userId;
      await subscriptionWithoutUser.save();

      // Remove the duplicate subscription
      await Subscription.deleteOne({ _id: subscriptionWithUser._id });
      console.log("Merged duplicate subscriptions");
    }
  }
};

/**
 * Handles the payment of a wallet and forcefully creates an invoice and pays it and updates the invoice record in the database
 * @param session Stripe Checkout.Session object containing session details
 * @returns Promise that resolves when the wallet payment is processed
 */
const handleWalletPayment = async (session: Stripe.Checkout.Session) => {
  try {
    const { payment_intent, amount_total, client_reference_id, customer } =
      session;

    if (!amount_total) {
      throw new Error("Amount total not found!");
    }

    const user = await User.findOne({ _id: client_reference_id });
    if (!user) {
      throw new Error("User not found!");
    }

    let walletTransactionObj = null;
    walletTransactionObj = await Wallet.findOne({ user: user._id });
    if (!walletTransactionObj) {
      walletTransactionObj = new Wallet({
        user: user._id,
        balance: amount_total / 100 || 0,
        currency: "USD",
      });
      await walletTransactionObj.save();
    } else {
      walletTransactionObj.balance += amount_total / 100 || 0;
      await walletTransactionObj.save();
    }

    const walletTransaction = new WalletTransaction({
      wallet: walletTransactionObj,
      user: user,
      amount: amount_total / 100 || 0,
      type: "credit",
      purpose: "Wallet top-up",
      stripePaymentIntentId: payment_intent,
      status: "success",
    });
    await walletTransaction.save();

    if (!payment_intent) {
      throw new Error("Payment intent not found!");
    }

    // Retrieve the PaymentIntent
    const paymentIntent = await stripe.paymentIntents.retrieve(
      payment_intent as string
    );

    if (!customer) {
      throw new Error("Customer not created!");
    }

    // Create a new invoice
    const invoice = await stripe.invoices.create({
      customer: customer as string,
      auto_advance: true, // Allow auto-finalization
      currency: paymentIntent.currency,
      collection_method: "charge_automatically", // This is important
    });

    if (!invoice.id) {
      throw new Error("Invoice not created!");
    }

    // Add an invoice item
    await stripe.invoiceItems.create({
      customer: customer as string,
      invoice: invoice.id,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      description: `Wallet payment`,
    });

    // Finalize and pay the invoice
    const paidInvoice = await stripe.invoices.pay(invoice.id, {
      paid_out_of_band: true,
    });

    if (paidInvoice) {
      const invoiceObj = new Invoice({
        invoiceId: paidInvoice.id,
        user: user,
        amount: amount_total / 100 || 0,
        subscriptionId: "",
        currency: "USD",
        date: paidInvoice.created,
        status: "Paid",
        invoicePdf: paidInvoice.invoice_pdf,
        invoiceUrl: paidInvoice.hosted_invoice_url,
      });
      await invoiceObj.save();
      console.log(
        `Invoice created successfully. Invoice ID: ${paidInvoice.id}`
      );
      broadcastPaymentEvents("wallet_updated", { id: user._id });
    }
  } catch (error) {
    console.error("Error handling wallet payment:", error);
  }
};

const createStripeCustomerByUser = async (
  user: typeof User
): Promise<string | null> => {
  try {
    const existingUser = await User.findOne({ _id: user._id });

    if (existingUser.stripeCustomerId) {
      const customerIdResponse = stripe.customers
        .retrieve(existingUser.stripeCustomerId)
        .then(async (customer) => {
          console.log("Customer found in Stripe:", customer);
          if (customer?.deleted) {
            existingUser.stripeCustomerId = null;
            await existingUser.save();
            return null;
          }
          return customer.id;
        })
        .catch(async (error) => {
          console.log("Error retrieving customer:", error);
          existingUser.stripeCustomerId = null;
          await existingUser.save();
          return null;
        });

      const customerId = await customerIdResponse;

      if (customerId) {
        return customerId;
      }
    }

    const customer = await stripe.customers.create({
      name: `${existingUser.firstName}${
        existingUser?.lastName ? ` ${existingUser.lastName}` : ""
      }`,
      metadata: { userId: existingUser._id },
    });

    existingUser.stripeCustomerId = customer.id;
    await existingUser.save();

    return customer.id;
  } catch (error) {
    console.error("Error creating customer:", error);
    return null;
  }
};

export const createNewCustomerSession = async (
  user: typeof User,
  type: "wallet" | "subscription"
): Promise<string | null> => {
  try {
    const customerId = await createStripeCustomerByUser(user);

    if (!customerId) {
      throw new Error("Customer not created!");
    }

    // Create a customer session
    const customerSession = await stripe.customerSessions.create({
      customer: customerId,
      components:
        type === "subscription"
          ? {
              pricing_table: {
                enabled: true,
              },
            }
          : {
              buy_button: {
                enabled: true,
              },
            },
    });

    return customerSession.client_secret;
  } catch (error) {
    console.error("Error:", error);
    return null;
  }
};
