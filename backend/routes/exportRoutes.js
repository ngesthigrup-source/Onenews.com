const express = require('express');
const router = express.Router();
const { 
    authenticateExportToken, 
    exportUsers, 
    exportArticles, 
    exportDonations, 
    exportSubscriptions 
} = require('../controllers/exportController');

// Apply authentication middleware to all export routes
router.use(authenticateExportToken);

/**
 * Export endpoints
 * All require header: Authorization: Bearer <ADMIN_EXPORT_TOKEN>
 */

// Export users
// GET /api/admin/export/users?format=csv&include_password=false
router.get('/users', exportUsers);

// Export articles
// GET /api/admin/export/articles?format=csv
router.get('/articles', exportArticles);

// Export donations
// GET /api/admin/export/donations?format=csv
router.get('/donations', exportDonations);

// Export subscriptions
// GET /api/admin/export/subscriptions?format=csv
router.get('/subscriptions', exportSubscriptions);

module.exports = router;
