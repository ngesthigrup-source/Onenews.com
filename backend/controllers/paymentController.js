const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Donation = require('../models/Donation');
const Subscription = require('../models/Subscription');

/**
 * POST /api/payments/donation/create-intent
 * Buat Stripe Payment Intent untuk donasi
 */
const createDonationPaymentIntent = async (req, res) => {
    try {
        const {
            amount,
            donor_email,
            donor_name,
            donation_type,
            is_anonymous,
            currency = 'usd'
        } = req.body;

        if (!amount || amount < 1) {
            return res.status(400).json({ success: false, message: 'Invalid amount' });
        }

        if (!donor_email) {
            return res.status(400).json({ success: false, message: 'Email is required' });
        }

        // Create payment intent dengan Stripe
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount), // Stripe expects amount in cents
            currency: currency,
            metadata: {
                donor_email,
                donor_name: is_anonymous ? 'Anonymous' : donor_name,
                donation_type,
                is_anonymous: is_anonymous ? 'true' : 'false'
            }
        });

        // Simpan donation record di database
        const donation = await Donation.createDonation({
            stripe_payment_intent_id: paymentIntent.id,
            donor_email,
            donor_name,
            amount: Math.round(amount),
            currency: currency.toUpperCase(),
            donation_type,
            is_anonymous,
            status: 'pending'
        });

        res.json({
            success: true,
            clientSecret: paymentIntent.client_secret,
            donationId: donation.id,
            amount: amount,
            currency: currency
        });
    } catch (error) {
        console.error('Error creating payment intent:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * POST /api/payments/subscription/create-intent
 * Buat subscription dengan Stripe
 */
const createSubscriptionPaymentIntent = async (req, res) => {
    try {
        const {
            plan,
            subscriber_email,
            subscriber_name,
            currency = 'usd'
        } = req.body;

        if (!plan) {
            return res.status(400).json({ success: false, message: 'Plan is required' });
        }

        if (!subscriber_email) {
            return res.status(400).json({ success: false, message: 'Email is required' });
        }

        // Define plans dengan pricing
        const plans = {
            'Supporter': 999, // $9.99 per month
            'Premium': 1999   // $19.99 per month
        };

        if (!plans[plan]) {
            return res.status(400).json({ success: false, message: 'Invalid plan' });
        }

        // Create atau get customer
        let customer = await stripe.customers.list({
            email: subscriber_email,
            limit: 1
        });

        if (customer.data.length === 0) {
            customer = await stripe.customers.create({
                email: subscriber_email,
                name: subscriber_name,
                metadata: { subscriber_email }
            });
        } else {
            customer = customer.data[0];
        }

        // Create payment intent untuk subscription
        const paymentIntent = await stripe.paymentIntents.create({
            amount: plans[plan],
            currency: currency,
            customer: customer.id,
            metadata: {
                plan,
                subscriber_email,
                type: 'subscription'
            }
        });

        // Simpan subscription record sebagai pending
        const subscription = await Subscription.createSubscription({
            stripe_customer_id: customer.id,
            subscriber_email,
            subscriber_name,
            plan,
            price_per_month: plans[plan],
            currency: currency.toUpperCase(),
            status: 'pending'
        });

        res.json({
            success: true,
            clientSecret: paymentIntent.client_secret,
            subscriptionId: subscription.id,
            customerId: customer.id,
            plan: plan,
            amount: plans[plan],
            currency: currency
        });
    } catch (error) {
        console.error('Error creating subscription:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * POST /api/payments/webhook
 * Handle Stripe webhook untuk payment confirmation
 */
const handleWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (err) {
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
        switch (event.type) {
            case 'payment_intent.succeeded':
                const paymentIntent = event.data.object;
                const { type } = paymentIntent.metadata;

                if (type === 'subscription') {
                    // Handle subscription payment
                    const subscription = await Subscription.createSubscription({
                        stripe_subscription_id: paymentIntent.id,
                        stripe_customer_id: paymentIntent.customer,
                        subscriber_email: paymentIntent.metadata.subscriber_email,
                        subscriber_name: paymentIntent.metadata.subscriber_name || '',
                        plan: paymentIntent.metadata.plan,
                        price_per_month: paymentIntent.amount,
                        currency: paymentIntent.currency.toUpperCase(),
                        status: 'active',
                        current_period_start: new Date(),
                        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                    });
                    console.log('Subscription created:', subscription.id);
                } else {
                    // Handle donation payment
                    const donation = await Donation.getDonationByPaymentIntentId(paymentIntent.id);
                    if (donation) {
                        await Donation.updateDonationStatus(donation.id, 'succeeded');
                        console.log('Donation succeeded:', donation.id);
                    }
                }
                break;

            case 'payment_intent.payment_failed':
                const failedPayment = event.data.object;
                const failedDonation = await Donation.getDonationByPaymentIntentId(failedPayment.id);
                if (failedDonation) {
                    await Donation.updateDonationStatus(failedDonation.id, 'failed');
                    console.log('Donation failed:', failedDonation.id);
                }
                break;

            case 'customer.subscription.updated':
                const updatedSubscription = event.data.object;
                await Subscription.updateFromStripeData(updatedSubscription.id, {
                    status: updatedSubscription.status,
                    current_period_start: new Date(updatedSubscription.current_period_start * 1000),
                    current_period_end: new Date(updatedSubscription.current_period_end * 1000),
                    cancel_at_period_end: updatedSubscription.cancel_at_period_end
                });
                console.log('Subscription updated:', updatedSubscription.id);
                break;

            case 'customer.subscription.deleted':
                const deletedSubscription = event.data.object;
                const subscription = await Subscription.getSubscriptionByStripeId(deletedSubscription.id);
                if (subscription) {
                    await Subscription.updateSubscriptionStatus(subscription.id, 'canceled');
                    console.log('Subscription canceled:', subscription.id);
                }
                break;
        }

        res.json({ received: true });
    } catch (error) {
        console.error('Webhook processing error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * GET /api/payments/donations
 * Dapatkan semua donasi
 */
const getDonations = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const offset = parseInt(req.query.offset) || 0;

        const result = await Donation.getAllDonations(limit, offset);

        res.json({
            success: true,
            data: result.donations,
            pagination: { limit, offset, total: result.total }
        });
    } catch (error) {
        console.error('Error fetching donations:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * GET /api/payments/donations/stats
 * Dapatkan statistik donasi
 */
const getDonationStats = async (req, res) => {
    try {
        const stats = await Donation.getDonationStats();
        res.json({ success: true, data: stats });
    } catch (error) {
        console.error('Error fetching donation stats:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * GET /api/payments/subscriptions
 * Dapatkan semua subscriptions
 */
const getSubscriptions = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const offset = parseInt(req.query.offset) || 0;

        const result = await Subscription.getAllSubscriptions(limit, offset);

        res.json({
            success: true,
            data: result.subscriptions,
            pagination: { limit, offset, total: result.total }
        });
    } catch (error) {
        console.error('Error fetching subscriptions:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * GET /api/payments/subscriptions/stats
 * Dapatkan statistik subscription
 */
const getSubscriptionStats = async (req, res) => {
    try {
        const stats = await Subscription.getSubscriptionStats();
        res.json({ success: true, data: stats });
    } catch (error) {
        console.error('Error fetching subscription stats:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    createDonationPaymentIntent,
    createSubscriptionPaymentIntent,
    handleWebhook,
    getDonations,
    getDonationStats,
    getSubscriptions,
    getSubscriptionStats
};
