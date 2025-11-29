/**
 * API Client untuk ONEBE News
 * Handles semua komunikasi dengan backend API
 */

// Use a relative API base so same-origin deployments work without changes.
const API_BASE_URL = '/api';

/**
 * Fetch wrapper dengan error handling
 */
async function apiCall(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const defaultOptions = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        },
        ...options
    };

    try {
        // Attach admin token automatically if available
        const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
        if (token) {
            defaultOptions.headers = defaultOptions.headers || {};
            defaultOptions.headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(url, defaultOptions);
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

/**
 * ==================== ARTICLES ====================
 */

// Dapatkan semua artikel
async function getAllArticles(limit = 10, offset = 0) {
    return await apiCall(`/articles?limit=${limit}&offset=${offset}`);
}

// Dapatkan artikel berdasarkan kategori
async function getArticlesByCategory(category, limit = 10, offset = 0) {
    return await apiCall(`/articles/category/${category}?limit=${limit}&offset=${offset}`);
}

// Dapatkan artikel berdasarkan ID
async function getArticleById(id) {
    return await apiCall(`/articles/${id}`);
}

// Dapatkan artikel featured
async function getFeaturedArticles(limit = 5) {
    return await apiCall(`/articles/featured?limit=${limit}`);
}

// Cari artikel
async function searchArticles(keyword, limit = 10, offset = 0) {
    return await apiCall(`/articles/search?q=${encodeURIComponent(keyword)}&limit=${limit}&offset=${offset}`);
}

// Buat artikel baru (Admin)
async function createArticle(articleData) {
    return await apiCall('/articles', {
        method: 'POST',
        body: JSON.stringify(articleData)
    });
}

// Update artikel (Admin)
async function updateArticle(id, articleData) {
    return await apiCall(`/articles/${id}`, {
        method: 'PUT',
        body: JSON.stringify(articleData)
    });
}

// Hapus artikel (Admin)
async function deleteArticle(id) {
    return await apiCall(`/articles/${id}`, {
        method: 'DELETE'
    });
}

/**
 * ==================== CATEGORIES ====================
 */

// Dapatkan semua kategori
async function getAllCategories() {
    return await apiCall('/categories');
}

// Dapatkan kategori berdasarkan slug
async function getCategoryBySlug(slug) {
    return await apiCall(`/categories/${slug}`);
}

/**
 * ==================== UTILITY FUNCTIONS ====================
 */

// Format tanggal
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Format jumlah views
function formatViews(views) {
    if (views >= 1000000) {
        return (views / 1000000).toFixed(1) + 'M';
    } else if (views >= 1000) {
        return (views / 1000).toFixed(1) + 'K';
    }
    return views.toString();
}

// Buat card artikel HTML
function createArticleCard(article) {
    // Ensure image and article links are root-relative so they work from any path
    const imageSrc = article.image_url || '/image/default.jpg';
    const articleHref = `/article/article.html?id=${article.id}`;
    return `
        <article class="article-card">
            <div class="article-image">
                <img src="${imageSrc}" alt="${article.title}">
                <span class="category-badge">${article.category}</span>
            </div>
            <div class="article-content">
                <h3 class="article-title">${article.title}</h3>
                <p class="article-subtitle">${article.subtitle || ''}</p>
                <div class="article-meta">
                    <span class="author">${article.author || 'Anonymous'}</span>
                    <span class="date">${formatDate(article.published_date)}</span>
                </div>
                <a href="${articleHref}" class="read-more">Read More →</a>
            </div>
        </article>
    `;
}

// Render artikel cards
function renderArticles(container, articles) {
    if (!articles || articles.length === 0) {
        container.innerHTML = '<p>No articles found</p>';
        return;
    }

    container.innerHTML = articles.map(article => createArticleCard(article)).join('');
}

// Get URL parameter
function getUrlParameter(name) {
    const url = new URL(window.location);
    return url.searchParams.get(name);
}

// Check API availability
async function checkAPIHealth() {
    try {
        const response = await fetch(`${API_BASE_URL.replace('/api', '')}/api/health`);
        return response.ok;
    } catch (error) {
        console.error('API not available:', error);
        return false;
    }
}

// Export untuk digunakan di file lain
window.OnebeAPI = {
    // Articles
    getAllArticles,
    getArticlesByCategory,
    getArticleById,
    getFeaturedArticles,
    searchArticles,
    createArticle,
    updateArticle,
    deleteArticle,
    
    // Categories
    getAllCategories,
    getCategoryBySlug,
    
    // Utilities
    formatDate,
    formatViews,
    createArticleCard,
    renderArticles,
    getUrlParameter,
    checkAPIHealth
};
