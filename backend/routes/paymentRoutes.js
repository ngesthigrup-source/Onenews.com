const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// Donation endpoints
router.post('/donation/create-intent', paymentController.createDonationPaymentIntent);
router.get('/donations', paymentController.getDonations);
router.get('/donations/stats', paymentController.getDonationStats);

// Subscription endpoints
router.post('/subscription/create-intent', paymentController.createSubscriptionPaymentIntent);
router.get('/subscriptions', paymentController.getSubscriptions);
router.get('/subscriptions/stats', paymentController.getSubscriptionStats);

// Webhook (raw body required - middleware handled in server.js)
router.post('/webhook', paymentController.handleWebhook);

module.exports = router;
