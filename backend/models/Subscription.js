const { v4: uuidv4 } = require('uuid');
const { dbRun, dbGet, dbAll } = require('../database/db');

class Subscription {
    /**
     * Buat subscription baru
     */
    static async createSubscription(data) {
        const id = uuidv4();
        const {
            stripe_subscription_id,
            stripe_customer_id,
            subscriber_email,
            subscriber_name,
            plan,
            price_per_month,
            currency = 'USD',
            status = 'active',
            current_period_start,
            current_period_end
        } = data;

        const sql = `
            INSERT INTO subscriptions (
                id, stripe_subscription_id, stripe_customer_id, 
                subscriber_email, subscriber_name, plan, price_per_month,
                currency, status, current_period_start, current_period_end
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        await dbRun(sql, [
            id,
            stripe_subscription_id,
            stripe_customer_id,
            subscriber_email,
            subscriber_name,
            plan,
            price_per_month,
            currency,
            status,
            current_period_start,
            current_period_end
        ]);

        return this.getSubscriptionById(id);
    }

    /**
     * Dapatkan subscription berdasarkan ID
     */
    static async getSubscriptionById(id) {
        const sql = 'SELECT * FROM subscriptions WHERE id = ?';
        return await dbGet(sql, [id]);
    }

    /**
     * Dapatkan subscription berdasarkan Stripe Subscription ID
     */
    static async getSubscriptionByStripeId(stripe_subscription_id) {
        const sql = 'SELECT * FROM subscriptions WHERE stripe_subscription_id = ?';
        return await dbGet(sql, [stripe_subscription_id]);
    }

    /**
     * Dapatkan subscription berdasarkan email
     */
    static async getSubscriptionByEmail(email) {
        const sql = 'SELECT * FROM subscriptions WHERE subscriber_email = ? AND status = ?';
        return await dbGet(sql, [email, 'active']);
    }

    /**
     * Update subscription status
     */
    static async updateSubscriptionStatus(id, status) {
        const sql = 'UPDATE subscriptions SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
        await dbRun(sql, [status, id]);
        return this.getSubscriptionById(id);
    }

    /**
     * Update subscription dengan data Stripe
     */
    static async updateFromStripeData(stripe_subscription_id, data) {
        const {
            status,
            current_period_start,
            current_period_end,
            cancel_at_period_end
        } = data;

        const sql = `
            UPDATE subscriptions 
            SET status = ?, 
                current_period_start = ?, 
                current_period_end = ?,
                cancel_at_period_end = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE stripe_subscription_id = ?
        `;

        await dbRun(sql, [
            status,
            current_period_start,
            current_period_end,
            cancel_at_period_end ? 1 : 0,
            stripe_subscription_id
        ]);

        const subscription = await this.getSubscriptionByStripeId(stripe_subscription_id);
        return subscription;
    }

    /**
     * Dapatkan semua subscription
     */
    static async getAllSubscriptions(limit = 10, offset = 0) {
        const sql = 'SELECT * FROM subscriptions ORDER BY created_at DESC LIMIT ? OFFSET ?';
        const subscriptions = await dbAll(sql, [limit, offset]);

        const countSql = 'SELECT COUNT(*) as total FROM subscriptions';
        const result = await dbGet(countSql);

        return {
            subscriptions,
            total: result.total
        };
    }

    /**
     * Dapatkan statistik subscription
     */
    static async getSubscriptionStats() {
        const sql = `
            SELECT 
                COUNT(*) as total_subscriptions,
                COUNT(CASE WHEN status = 'active' THEN 1 END) as active_subscriptions,
                COUNT(CASE WHEN status = 'canceled' THEN 1 END) as canceled_subscriptions,
                COUNT(CASE WHEN plan = 'Supporter' THEN 1 END) as supporter_count,
                COUNT(CASE WHEN plan = 'Premium' THEN 1 END) as premium_count,
                SUM(CASE WHEN status = 'active' THEN price_per_month ELSE 0 END) as monthly_recurring_revenue
            FROM subscriptions
        `;
        return await dbGet(sql);
    }

    /**
     * Cancel subscription
     */
    static async cancelSubscription(id, cancel_at_period_end = true) {
        const status = cancel_at_period_end ? 'active' : 'canceled';
        const sql = `
            UPDATE subscriptions 
            SET cancel_at_period_end = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `;
        await dbRun(sql, [cancel_at_period_end ? 1 : 0, id]);
        
        if (!cancel_at_period_end) {
            await this.updateSubscriptionStatus(id, 'canceled');
        }
        
        return this.getSubscriptionById(id);
    }
}

module.exports = Subscription;
