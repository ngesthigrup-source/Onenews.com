const { v4: uuidv4 } = require('uuid');
const { dbRun, dbGet, dbAll } = require('../database/db');

class Donation {
    /**
     * Buat donasi baru
     */
    static async createDonation(data) {
        const id = uuidv4();
        const {
            stripe_payment_intent_id,
            donor_name,
            donor_email,
            amount,
            currency = 'USD',
            donation_type = 'once',
            is_anonymous = false,
            payment_method = 'card',
            status = 'pending'
        } = data;

        const sql = `
            INSERT INTO donations (
                id, stripe_payment_intent_id, donor_name, donor_email, 
                amount, currency, donation_type, is_anonymous, 
                payment_method, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        await dbRun(sql, [
            id,
            stripe_payment_intent_id,
            is_anonymous ? null : donor_name,
            donor_email,
            amount,
            currency,
            donation_type,
            is_anonymous ? 1 : 0,
            payment_method,
            status
        ]);

        return this.getDonationById(id);
    }

    /**
     * Dapatkan donasi berdasarkan ID
     */
    static async getDonationById(id) {
        const sql = 'SELECT * FROM donations WHERE id = ?';
        return await dbGet(sql, [id]);
    }

    /**
     * Dapatkan donasi berdasarkan Stripe Payment Intent ID
     */
    static async getDonationByPaymentIntentId(stripe_payment_intent_id) {
        const sql = 'SELECT * FROM donations WHERE stripe_payment_intent_id = ?';
        return await dbGet(sql, [stripe_payment_intent_id]);
    }

    /**
     * Update status donasi
     */
    static async updateDonationStatus(id, status) {
        const sql = 'UPDATE donations SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
        await dbRun(sql, [status, id]);
        return this.getDonationById(id);
    }

    /**
     * Dapatkan semua donasi
     */
    static async getAllDonations(limit = 10, offset = 0) {
        const sql = 'SELECT * FROM donations ORDER BY created_at DESC LIMIT ? OFFSET ?';
        const donations = await dbAll(sql, [limit, offset]);

        const countSql = 'SELECT COUNT(*) as total FROM donations';
        const result = await dbGet(countSql);

        return {
            donations,
            total: result.total
        };
    }

    /**
     * Dapatkan statistik donasi
     */
    static async getDonationStats() {
        const sql = `
            SELECT 
                COUNT(*) as total_donations,
                COUNT(CASE WHEN status = 'succeeded' THEN 1 END) as successful_donations,
                SUM(CASE WHEN status = 'succeeded' THEN amount ELSE 0 END) as total_amount,
                AVG(CASE WHEN status = 'succeeded' THEN amount ELSE 0 END) as average_donation,
                COUNT(CASE WHEN donation_type = 'monthly' THEN 1 END) as monthly_donations
            FROM donations
        `;
        return await dbGet(sql);
    }
}

module.exports = Donation;
