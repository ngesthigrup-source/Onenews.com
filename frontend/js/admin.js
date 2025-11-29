/**
 * Admin Panel JavaScript
 * Mengelola semua fungsi admin untuk ONEBE News
 */

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Setup logout handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            handleLogout();
        });
    }

    // Navigation handler
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.addEventListener('click', function(e) {
            if (this.id === 'logoutBtn') return; // Skip logout link
            
            e.preventDefault();
            const section = this.dataset.section;
            
            // Update active nav
            document.querySelectorAll('.sidebar-nav a').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Update active section
            document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
            document.getElementById(section).classList.add('active');
            
            // Load section-specific data
            if (section === 'articles') {
                loadArticles();
            } else if (section === 'dashboard') {
                loadDashboard();
            } else if (section === 'categories') {
                loadCategories();
            } else if (section === 'create') {
                loadCreateForm();
            }
        });
    });
    
    // Article form submission
    const articleForm = document.getElementById('article-form');
    if (articleForm) {
        articleForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            try {
                const formData = {
                    title: document.getElementById('title').value,
                    subtitle: document.getElementById('subtitle').value || '',
                    content: document.getElementById('content').value,
                    category: document.getElementById('category').value,
                    author: document.getElementById('author').value || 'Anonymous',
                    image_url: document.getElementById('image_url').value || ''
                };
                
                if (!formData.title || !formData.content || !formData.category) {
                    alert('Please fill in all required fields');
                    return;
                }
                
                const response = await OnebeAPI.createArticle(formData);
                
                if (response.success) {
                    alert('Article published successfully!');
                    this.reset();
                    // Go back to articles list
                    const dashLink = document.querySelector('[data-section="dashboard"]');
                    if (dashLink) dashLink.click();
                } else {
                    alert('Error: ' + (response.message || 'Unknown error'));
                }
            } catch (error) {
                console.error('Error creating article:', error);
                alert('Error: ' + error.message);
            }
        });
    }
    
    // Edit form submission
    const editForm = document.getElementById('edit-form');
    if (editForm) {
        editForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            try {
                const articleId = document.getElementById('edit-id').value;
                const formData = {
                    title: document.getElementById('edit-title').value,
                    subtitle: document.getElementById('edit-subtitle').value || '',
                    content: document.getElementById('edit-content').value,
                    category: document.getElementById('edit-category').value,
                    author: document.getElementById('edit-author').value || 'Anonymous'
                };
                
                const response = await OnebeAPI.updateArticle(articleId, formData);
                
                if (response.success) {
                    alert('Article updated successfully!');
                    closeEditModal();
                    loadArticles();
                } else {
                    alert('Error: ' + (response.message || 'Unknown error'));
                }
            } catch (error) {
                console.error('Error updating article:', error);
                alert('Error: ' + error.message);
            }
        });
    }
    
    // Edit modal close handlers
    const editModal = document.getElementById('edit-modal');
    if (editModal) {
        const closeBtn = editModal.querySelector('.close');
        if (closeBtn) {
            closeBtn.onclick = () => {
                editModal.classList.remove('active');
            };
        }
        
        window.onclick = (event) => {
            if (event.target === editModal) {
                editModal.classList.remove('active');
            }
        };
    }
    
    // Load dashboard on startup
    loadDashboard();
});

/**
 * DASHBOARD
 */
async function loadDashboard() {
    try {
        // Check API health
        const apiAvailable = await OnebeAPI.checkAPIHealth();
        document.getElementById('api-status').textContent = apiAvailable ? '✅ Online' : '❌ Offline';
        
        // Get articles count
        const articlesResponse = await OnebeAPI.getAllArticles(1, 0);
        document.getElementById('total-articles').textContent = articlesResponse.pagination.total;
        
        // Get categories count
        const categoriesResponse = await OnebeAPI.getAllCategories();
        document.getElementById('total-categories').textContent = categoriesResponse.data.length;
        
        // Get featured articles count
        const featuredResponse = await OnebeAPI.getFeaturedArticles(100);
        document.getElementById('featured-articles').textContent = featuredResponse.data.length;
    } catch (error) {
        console.error('Dashboard load error:', error);
        document.getElementById('api-status').textContent = '❌ Offline';
    }
}

/**
 * ARTICLES MANAGEMENT
 */
async function loadArticles(limit = 10, offset = 0) {
    try {
        const response = await OnebeAPI.getAllArticles(limit, offset);
        const tbody = document.getElementById('articles-tbody');
        
        if (response.data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6">No articles found</td></tr>';
            return;
        }
        
        tbody.innerHTML = response.data.map(article => `
            <tr>
                <td>${article.title}</td>
                <td>${article.category}</td>
                <td>${article.author || 'N/A'}</td>
                <td>${OnebeAPI.formatViews(article.views)}</td>
                <td>${OnebeAPI.formatDate(article.published_date)}</td>
                <td class="actions">
                    <button onclick="editArticle('${article.id}')" class="btn-small btn-edit">Edit</button>
                    <button onclick="deleteArticle('${article.id}')" class="btn-small btn-delete">Delete</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading articles:', error);
        document.getElementById('articles-tbody').innerHTML = '<tr><td colspan="6">Error loading articles</td></tr>';
    }
}

/**
 * CATEGORIES MANAGEMENT
 */
async function loadCategories() {
    try {
        const response = await OnebeAPI.getAllCategories();
        const grid = document.getElementById('categories-grid');
        
        grid.innerHTML = response.data.map(category => `
            <div class="category-card">
                <h3>${category.name}</h3>
                <p>${category.slug}</p>
                <button onclick="editCategory('${category.id}')" class="btn-small">Edit</button>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading categories:', error);
        document.getElementById('categories-grid').innerHTML = '<p>Error loading categories</p>';
    }
}

/**
 * CREATE ARTICLE
 */
async function loadCreateForm() {
    try {
        const categoriesResponse = await OnebeAPI.getAllCategories();
        const categorySelect = document.getElementById('category');
        
        if (categorySelect) {
            categorySelect.innerHTML = '<option value="">Select Category</option>' + 
                categoriesResponse.data.map(cat => 
                    `<option value="${cat.name}">${cat.name}</option>`
                ).join('');
        }
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

/**
 * EDIT ARTICLE
 */
async function editArticle(articleId) {
    try {
        // Get article data
        const response = await OnebeAPI.getArticleById(articleId);
        const article = response.data;
        
        // Populate form
        document.getElementById('edit-id').value = article.id;
        document.getElementById('edit-title').value = article.title;
        document.getElementById('edit-subtitle').value = article.subtitle || '';
        document.getElementById('edit-category').value = article.category;
        document.getElementById('edit-author').value = article.author || '';
        document.getElementById('edit-content').value = article.content;
        
        // Load categories
        const categoriesResponse = await OnebeAPI.getAllCategories();
        const categorySelect = document.getElementById('edit-category');
        categorySelect.innerHTML = categoriesResponse.data.map(cat => 
            `<option value="${cat.name}" ${cat.name === article.category ? 'selected' : ''}>${cat.name}</option>`
        ).join('');
        
        // Show modal
        const editModal = document.getElementById('edit-modal');
        if (editModal) {
            editModal.classList.add('active');
        }
    } catch (error) {
        console.error('Error loading article:', error);
        alert('Error loading article');
    }
}

function closeEditModal() {
    const editModal = document.getElementById('edit-modal');
    if (editModal) {
        editModal.classList.remove('active');
    }
}

/**
 * DELETE ARTICLE
 */
async function deleteArticle(articleId) {
    if (!confirm('Are you sure you want to delete this article?')) {
        return;
    }
    
    try {
        const response = await OnebeAPI.deleteArticle(articleId);
        
        if (response.success) {
            alert('Article deleted successfully');
            loadArticles();
        } else {
            alert('Error deleting article: ' + response.message);
        }
    } catch (error) {
        console.error('Error deleting article:', error);
        alert('Error: ' + error.message);
    }
}


/**
 * CREATE NEW ARTICLE BUTTON
 */
function createNewArticle() {
    document.querySelectorAll('.sidebar-nav a').forEach(l => l.classList.remove('active'));
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    
    const createLink = document.querySelector('[data-section="create"]');
    if (createLink) {
        createLink.classList.add('active');
        document.getElementById('create').classList.add('active');
    }
}

/**
 * LOGOUT HANDLER
 */
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear authentication token
        localStorage.removeItem('adminToken');
        // Redirect to login page
        window.location.href = '/login.html';
    }
}
