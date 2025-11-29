const Category = require('../models/Category');

/**
 * GET /api/categories - Dapatkan semua kategori
 */
const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.getAllCategories();
        
        res.json({
            success: true,
            data: categories
        });
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * GET /api/categories/:slug - Dapatkan kategori berdasarkan slug
 */
const getCategoryBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const category = await Category.getCategoryBySlug(slug);
        
        if (!category) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }
        
        res.json({
            success: true,
            data: category
        });
    } catch (error) {
        console.error('Error fetching category:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getAllCategories,
    getCategoryBySlug
};
