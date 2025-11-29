const express = require('express');
const router = express.Router();
const articleController = require('../controllers/articleController');
const { authenticateAdmin } = require('../middleware/adminAuth');

// Public routes
router.get('/', articleController.getAllArticles);
router.get('/featured', articleController.getFeaturedArticles);
router.get('/search', articleController.searchArticles);
router.get('/category/:category', articleController.getArticlesByCategory);
router.get('/:id', articleController.getArticleById);

// Admin routes (require authentication)
router.post('/', authenticateAdmin, articleController.createArticle);
router.put('/:id', authenticateAdmin, articleController.updateArticle);
router.delete('/:id', authenticateAdmin, articleController.deleteArticle);

module.exports = router;
