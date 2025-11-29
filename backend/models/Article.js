const { dbRun, dbGet, dbAll } = require('../database/db');
const { v4: uuidv4 } = require('uuid');

/**
 * Buat artikel baru
 * published_date dan updated_date akan otomatis diisi dengan CURRENT_TIMESTAMP
 */
const createArticle = async (articleData) => {
    const { title, subtitle, content, category, author, image_url } = articleData;
    const id = uuidv4();
    
    const sql = `
        INSERT INTO articles (id, title, subtitle, content, category, author, image_url, published_date, updated_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `;
    
    const params = [id, title, subtitle, content, category, author, image_url];
    
    await dbRun(sql, params);
    
    // Return artikel dengan timestamp dari DB
    return await getArticleById(id);
};

/**
 * Dapatkan semua artikel dengan paginasi
 */
const getAllArticles = async (limit = 10, offset = 0) => {
    const sql = `
        SELECT * FROM articles 
        WHERE status = 'published'
        ORDER BY published_date DESC
        LIMIT ? OFFSET ?
    `;
    
    const articles = await dbAll(sql, [limit, offset]);
    
    const countSql = 'SELECT COUNT(*) as total FROM articles WHERE status = "published"';
    const result = await dbGet(countSql);
    
    return {
        articles,
        total: result.total,
        limit,
        offset
    };
};

/**
 * Dapatkan artikel berdasarkan kategori
 */
const getArticlesByCategory = async (category, limit = 10, offset = 0) => {
    const sql = `
        SELECT * FROM articles 
        WHERE category = ? AND status = 'published'
        ORDER BY published_date DESC
        LIMIT ? OFFSET ?
    `;
    
    const articles = await dbAll(sql, [category, limit, offset]);
    
    const countSql = 'SELECT COUNT(*) as total FROM articles WHERE category = ? AND status = "published"';
    const result = await dbGet(countSql, [category]);
    
    return {
        articles,
        total: result.total,
        limit,
        offset
    };
};

/**
 * Dapatkan artikel berdasarkan ID
 */
const getArticleById = async (id) => {
    // Update views count
    await dbRun('UPDATE articles SET views = views + 1 WHERE id = ?', [id]);
    
    const sql = 'SELECT * FROM articles WHERE id = ? AND status = "published"';
    return await dbGet(sql, [id]);
};

/**
 * Dapatkan artikel featured
 */
const getFeaturedArticles = async (limit = 5) => {
    const sql = `
        SELECT * FROM articles 
        WHERE featured = 1 AND status = 'published'
        ORDER BY published_date DESC
        LIMIT ?
    `;
    
    return await dbAll(sql, [limit]);
};

/**
 * Update artikel
 */
const updateArticle = async (id, articleData) => {
    const { title, subtitle, content, category, author, image_url } = articleData;
    
    const sql = `
        UPDATE articles 
        SET title = ?, subtitle = ?, content = ?, category = ?, author = ?, image_url = ?, updated_date = CURRENT_TIMESTAMP
        WHERE id = ?
    `;
    
    const params = [title, subtitle, content, category, author, image_url, id];
    await dbRun(sql, params);
    
    return await getArticleById(id);
};

/**
 * Hapus artikel
 */
const deleteArticle = async (id) => {
    const sql = 'UPDATE articles SET status = "deleted" WHERE id = ?';
    await dbRun(sql, [id]);
};

/**
 * Cari artikel berdasarkan keyword
 */
const searchArticles = async (keyword, limit = 10, offset = 0) => {
    const sql = `
        SELECT * FROM articles 
        WHERE (title LIKE ? OR subtitle LIKE ? OR content LIKE ?) AND status = 'published'
        ORDER BY published_date DESC
        LIMIT ? OFFSET ?
    `;
    
    const searchTerm = `%${keyword}%`;
    const articles = await dbAll(sql, [searchTerm, searchTerm, searchTerm, limit, offset]);
    
    const countSql = `
        SELECT COUNT(*) as total FROM articles 
        WHERE (title LIKE ? OR subtitle LIKE ? OR content LIKE ?) AND status = 'published'
    `;
    const result = await dbGet(countSql, [searchTerm, searchTerm, searchTerm]);
    
    return {
        articles,
        total: result.total,
        limit,
        offset
    };
};

module.exports = {
    createArticle,
    getAllArticles,
    getArticlesByCategory,
    getArticleById,
    getFeaturedArticles,
    updateArticle,
    deleteArticle,
    searchArticles
};
