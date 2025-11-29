const { dbRun, dbGet, dbAll } = require('../database/db');
const { v4: uuidv4 } = require('uuid');

/**
 * Dapatkan semua kategori
 */
const getAllCategories = async () => {
    const sql = 'SELECT * FROM categories ORDER BY name ASC';
    return await dbAll(sql);
};

/**
 * Dapatkan kategori berdasarkan ID
 */
const getCategoryById = async (id) => {
    const sql = 'SELECT * FROM categories WHERE id = ?';
    return await dbGet(sql, [id]);
};

/**
 * Dapatkan kategori berdasarkan slug
 */
const getCategoryBySlug = async (slug) => {
    const sql = 'SELECT * FROM categories WHERE slug = ?';
    return await dbGet(sql, [slug]);
};

/**
 * Buat kategori baru
 */
const createCategory = async (name, slug) => {
    const id = uuidv4();
    
    const sql = 'INSERT INTO categories (id, name, slug) VALUES (?, ?, ?)';
    const params = [id, name, slug];
    
    await dbRun(sql, params);
    return { id, name, slug };
};

module.exports = {
    getAllCategories,
    getCategoryById,
    getCategoryBySlug,
    createCategory
};
