const Article = require('../models/Article');

/**
 * GET /api/articles - Dapatkan semua artikel
 */
const getAllArticles = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const offset = parseInt(req.query.offset) || 0;
        
        const result = await Article.getAllArticles(limit, offset);
        
        res.json({
            success: true,
            data: result.articles,
            pagination: {
                limit,
                offset,
                total: result.total
            }
        });
    } catch (error) {
        console.error('Error fetching articles:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * GET /api/articles/category/:category - Dapatkan artikel berdasarkan kategori
 */
const getArticlesByCategory = async (req, res) => {
    try {
        const { category } = req.params;
        const limit = parseInt(req.query.limit) || 10;
        const offset = parseInt(req.query.offset) || 0;
        
        const result = await Article.getArticlesByCategory(category, limit, offset);
        
        res.json({
            success: true,
            data: result.articles,
            pagination: {
                limit,
                offset,
                total: result.total
            }
        });
    } catch (error) {
        console.error('Error fetching articles by category:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * GET /api/articles/:id - Dapatkan artikel berdasarkan ID
 */
const getArticleById = async (req, res) => {
    try {
        const { id } = req.params;
        const article = await Article.getArticleById(id);
        
        if (!article) {
            return res.status(404).json({ success: false, message: 'Article not found' });
        }
        
        res.json({
            success: true,
            data: article
        });
    } catch (error) {
        console.error('Error fetching article:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * GET /api/articles/featured - Dapatkan artikel featured
 */
const getFeaturedArticles = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 5;
        const articles = await Article.getFeaturedArticles(limit);
        
        res.json({
            success: true,
            data: articles
        });
    } catch (error) {
        console.error('Error fetching featured articles:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * GET /api/articles/search - Cari artikel
 */
const searchArticles = async (req, res) => {
    try {
        const { q, limit = 10, offset = 0 } = req.query;
        
        if (!q) {
            return res.status(400).json({ success: false, message: 'Search keyword required' });
        }
        
        const result = await Article.searchArticles(q, parseInt(limit), parseInt(offset));
        
        res.json({
            success: true,
            data: result.articles,
            pagination: {
                limit: parseInt(limit),
                offset: parseInt(offset),
                total: result.total
            }
        });
    } catch (error) {
        console.error('Error searching articles:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * POST /api/articles - Buat artikel baru (Admin only)
 */
const createArticle = async (req, res) => {
    try {
        const { title, subtitle, content, category, author, image_url } = req.body;
        
        if (!title || !content || !category) {
            return res.status(400).json({ 
                success: false, 
                message: 'Title, content, and category are required' 
            });
        }
        
        const article = await Article.createArticle({
            title,
            subtitle,
            content,
            category,
            author,
            image_url
        });
        
        res.status(201).json({
            success: true,
            message: 'Article created successfully',
            data: article
        });
    } catch (error) {
        console.error('Error creating article:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * PUT /api/articles/:id - Update artikel (Admin only)
 */
const updateArticle = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, subtitle, content, category, author, image_url } = req.body;
        
        const article = await Article.updateArticle(id, {
            title,
            subtitle,
            content,
            category,
            author,
            image_url
        });
        
        if (!article) {
            return res.status(404).json({ success: false, message: 'Article not found' });
        }
        
        res.json({
            success: true,
            message: 'Article updated successfully',
            data: article
        });
    } catch (error) {
        console.error('Error updating article:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * DELETE /api/articles/:id - Hapus artikel (Admin only)
 */
const deleteArticle = async (req, res) => {
    try {
        const { id } = req.params;
        
        await Article.deleteArticle(id);
        
        res.json({
            success: true,
            message: 'Article deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting article:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getAllArticles,
    getArticlesByCategory,
    getArticleById,
    getFeaturedArticles,
    searchArticles,
    createArticle,
    updateArticle,
    deleteArticle
};
