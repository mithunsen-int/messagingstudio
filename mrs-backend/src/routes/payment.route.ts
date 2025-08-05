import express from 'express';
import { handleStripeWebhook } from '../controllers/payment/webhook.controller';
import { createCustomerSession, getInvoiceList, getSubscribedPlan, getWalletBalance } from '../controllers/payment/payment.controller';

const router = express.Router();

router.post('/stripe-webhook', handleStripeWebhook);
router.get('/get-invoice-list', getInvoiceList);
router.get('/get-subscribed-plan', getSubscribedPlan);
router.get('/get-wallet-balance', getWalletBalance);
router.post('/create-customer-session', createCustomerSession);

export default router;
