/**
 * PortalBerita Indonesia - Main JavaScript File
 * Berisi semua fungsi JavaScript yang diperlukan untuk website
 */

document.addEventListener('DOMContentLoaded', function() {
    // Inisialisasi Feather Icons - PENTING untuk menu hamburger
    if (typeof feather !== 'undefined') {
        feather.replace();
    }
    
    // ==================== MENU HAMBURGER ====================
    const hamburgerMenu = document.querySelector('.hamburger-menu');
    const closeMenu = document.querySelector('.close-menu');
    const mobileNav = document.querySelector('.mobile-nav');
    const overlay = document.querySelector('.overlay');
    
    // Fungsi untuk membuka menu mobile
    function openMobileMenu() {
        if (mobileNav && overlay) {
            mobileNav.classList.add('active');
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden'; // Mencegah scrolling saat menu terbuka
        }
    }
    
    // Fungsi untuk menutup menu mobile
    function closeMobileMenu() {
        if (mobileNav && overlay) {
            mobileNav.classList.remove('active');
            overlay.classList.remove('active');
            document.body.style.overflow = ''; // Kembalikan scrolling
        }
    }
    
    // Event listeners untuk menu hamburger
    if (hamburgerMenu) {
        hamburgerMenu.addEventListener('click', openMobileMenu);
    }
    
    if (closeMenu) {
        closeMenu.addEventListener('click', closeMobileMenu);
    }
    
    if (overlay) {
        overlay.addEventListener('click', closeMobileMenu);
    }
    
    // Menutup menu saat link diklik
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-menu a');
    if (mobileNavLinks) {
        mobileNavLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                // Jangan tutup menu jika link adalah dropdown atau memiliki submenu
                if (!this.getAttribute('data-toggle')) {
                    closeMobileMenu();
                }
            });
        });
    }
    
    // Menutup menu saat tombol ESC ditekan
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && mobileNav && mobileNav.classList.contains('active')) {
            closeMobileMenu();
        }
    });
    
    // Menutup menu saat ukuran layar berubah ke desktop
    window.addEventListener('resize', function() {
        if (window.innerWidth > 992 && mobileNav && mobileNav.classList.contains('active')) {
            closeMobileMenu();
        }
    });
    
    // ==================== SEARCH BAR ====================
    const searchInput = document.querySelector('.search-bar input');
    
    if (searchInput) {
        // Fungsi untuk melakukan pencarian langsung di halaman
        async function performSearch() {
            const searchTerm = searchInput.value.trim();
            if (!searchTerm) return;
            
            try {
                // Fetch hasil search dari API
                const response = await fetch(`/api/articles/search?q=${encodeURIComponent(searchTerm)}&limit=50`);
                const data = await response.json();
                
                if (data.success && data.data.length > 0) {
                    // Tampilkan hasil search dengan highlight
                    displaySearchResults(data.data, searchTerm);
                    // Scroll ke hasil search
                    document.querySelector('main').scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else {
                    // Tampilkan pesan tidak ada hasil
                    showSearchNoResults(searchTerm);
                }
            } catch (error) {
                console.error('Search error:', error);
                alert('Error performing search');
            }
        }
        
        // Fungsi untuk menampilkan hasil search
        function displaySearchResults(articles, searchTerm) {
            const newsGrid = document.querySelector('.news-grid');
            if (!newsGrid) return;
            
            // Clear current grid
            newsGrid.innerHTML = '';
            
            // Add search title
            const searchTitle = document.createElement('div');
            searchTitle.style.cssText = 'grid-column: 1/-1; padding: 20px 0; border-bottom: 2px solid #e0e0e0; margin-bottom: 20px;';
            searchTitle.innerHTML = `<h2 style="margin: 0; font-size: 24px; color: #333;">Search Results for "<strong>${searchTerm}</strong>" (${articles.length})</h2>`;
            newsGrid.appendChild(searchTitle);
            
            // Add articles
            articles.forEach(article => {
                const articleElement = document.createElement('a');
                articleElement.href = `/article/article.html?id=${article.id}`;
                articleElement.className = 'news-card';
                articleElement.innerHTML = `
                    <div class="news-image">
                        <img src="${article.image_url || 'https://via.placeholder.com/400x300?text=No+Image'}" alt="${article.title}" onerror="this.src='https://via.placeholder.com/400x300?text=No+Image'">
                        <span class="category-badge">${article.category}</span>
                    </div>
                    <div class="news-content">
                        <h3>${article.title}</h3>
                        <p>${article.subtitle || article.content.substring(0, 100)}</p>
                        <div class="news-meta">
                            <span>${article.author || 'Unknown'}</span>
                            <span>${formatDate(article.published_date)}</span>
                        </div>
                    </div>
                `;
                newsGrid.appendChild(articleElement);
            });
            
            // Add clear search button
            const clearBtn = document.createElement('div');
            clearBtn.style.cssText = 'grid-column: 1/-1; text-align: center; padding: 20px;';
            clearBtn.innerHTML = `<button id="clearSearchBtn" style="padding: 10px 30px; background: #ddd; border: none; border-radius: 5px; cursor: pointer; font-size: 14px;">Clear Search</button>`;
            newsGrid.appendChild(clearBtn);
            
            document.getElementById('clearSearchBtn').addEventListener('click', clearSearch);
        }
        
        // Fungsi untuk menampilkan pesan tidak ada hasil
        function showSearchNoResults(searchTerm) {
            const newsGrid = document.querySelector('.news-grid');
            if (!newsGrid) return;
            
            newsGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
                    <h2>No Results Found</h2>
                    <p>No articles found for "<strong>${searchTerm}</strong>"</p>
                    <button id="clearSearchBtn" style="padding: 10px 30px; background: #ddd; border: none; border-radius: 5px; cursor: pointer; margin-top: 20px;">Clear Search</button>
                </div>
            `;
            
            document.getElementById('clearSearchBtn').addEventListener('click', clearSearch);
        }
        
        // Fungsi untuk menghapus hasil search
        function clearSearch() {
            searchInput.value = '';
            location.reload(); // Reload halaman untuk tampilkan artikel default
        }
        
        // Format date helper
        function formatDate(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        }
        
        // Event listener untuk Enter key
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
        
        // Event listener untuk search button/icon (jika ada)
        const searchBtn = document.querySelector('.search-icon, .search-btn');
        if (searchBtn) {
            searchBtn.addEventListener('click', performSearch);
        }
    }
    
    // ==================== SEARCH BAR MOBILE ====================
    const mobileSearchIcon = document.getElementById('mobileSearchIcon');
    const searchBar = document.getElementById('searchBar');
    
    // Toggle search bar visibility when mobile search icon is clicked
    if (mobileSearchIcon && searchBar) {
        mobileSearchIcon.addEventListener('click', function() {
            searchBar.classList.toggle('active');
            
            // Focus on input field when search bar is opened
            if (searchBar.classList.contains('active')) {
                searchBar.querySelector('input').focus();
            }
        });
        
        // Close search bar when clicking outside
        document.addEventListener('click', function(event) {
            const isClickInsideSearch = searchBar.contains(event.target) || mobileSearchIcon.contains(event.target);
            
            if (!isClickInsideSearch && searchBar.classList.contains('active')) {
                searchBar.classList.remove('active');
            }
        });
    }
    
    // ==================== MODAL DONASI ====================
    const modal = document.getElementById('donation-modal');
    const openModalTriggers = document.querySelectorAll('.donate-trigger');
    const closeModalBtn = modal ? modal.querySelector('.close-modal') : null;
    const cancelBtn = modal ? modal.querySelector('.btn-cancel') : null;
    const confirmBtn = modal ? modal.querySelector('.btn-confirm') : null;
    const amountInput = modal ? document.getElementById('donation-amount-input') : null;
    const paymentMethods = modal ? modal.querySelectorAll('.payment-method') : null;
    let selectedMethod = null;
    let selectedAmount = 0;

    if (modal) {
        // Fungsi untuk membuka modal
        function openModal(amount = 0) {
            selectedAmount = amount;
            if(amountInput) amountInput.value = amount || '';
            modal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Mencegah scroll di background
        }

        // Fungsi untuk menutup modal
        function closeModal() {
            modal.classList.remove('active');
            document.body.style.overflow = ''; // Kembalikan scroll
            // Reset selection
            if(paymentMethods) {
                paymentMethods.forEach(method => method.classList.remove('selected'));
            }
            selectedMethod = null;
        }

        // Event listener untuk tombol buka modal
        if(openModalTriggers) {
            openModalTriggers.forEach(trigger => {
                trigger.addEventListener('click', (e) => {
                    e.preventDefault();
                    const amount = trigger.dataset.amount;
                    openModal(amount);
                });
            });
        }

        // Event listener untuk tombol tutup (X dan Cancel)
        if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
        if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

        // Event listener untuk klik di luar modal content
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });

        // Event listener untuk memilih metode pembayaran
        if(paymentMethods) {
            paymentMethods.forEach(method => {
                method.addEventListener('click', () => {
                    paymentMethods.forEach(m => m.classList.remove('selected'));
                    method.classList.add('selected');
                    selectedMethod = method.dataset.method;
                });
            });
        }

        // Event listener untuk tombol konfirmasi
        if(confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                const finalAmount = amountInput ? amountInput.value : selectedAmount;
                if (!finalAmount || finalAmount <= 0) {
                    alert('Please enter a valid donation amount.');
                    return;
                }
                if (!selectedMethod) {
                    alert('Please select a payment method.');
                    return;
                }
                // Di sini Anda bisa menambahkan logika untuk redirect ke gateway pembayaran
                alert(`Thank you for your donation of $${finalAmount} via ${selectedMethod}! (This is a demo)`);
                closeModal();
            });
        }
    }
    
    // ==================== SMOOTH SCROLL ====================
    // Fungsi untuk smooth scrolling ke anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // ==================== FORM HANDLING ====================
    // Fungsi untuk handling form submission
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            // Cek apakah form memiliki kelas khusus untuk handling kustom
            if (!form.classList.contains('no-prevent')) {
                e.preventDefault();
                
                // Logika form submission bisa ditambahkan di sini
                // Misalnya: validasi, AJAX submission, dll.
                
                // Contoh: Tampilkan pesan sukses
                const submitBtn = form.querySelector('button[type="submit"]');
                const originalText = submitBtn ? submitBtn.textContent : '';
                
                if (submitBtn) {
                    submitBtn.textContent = 'Mengirim...';
                    submitBtn.disabled = true;
                    
                    // Simulasi pengiriman form
                    setTimeout(() => {
                        submitBtn.textContent = 'Terkirim!';
                        submitBtn.style.backgroundColor = '#28a745';
                        
                        // Reset form
                        setTimeout(() => {
                            form.reset();
                            submitBtn.textContent = originalText;
                            submitBtn.disabled = false;
                            submitBtn.style.backgroundColor = '';
                        }, 2000);
                    }, 1500);
                }
            }
        });
    });
    
    // ==================== LAZY LOADING IMAGES ====================
    // Fungsi untuk lazy loading gambar
    const lazyImages = document.querySelectorAll('img[data-src]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        lazyImages.forEach(img => {
            imageObserver.observe(img);
        });
    } else {
        // Fallback untuk browser yang tidak mendukung IntersectionObserver
        lazyImages.forEach(img => {
            img.src = img.dataset.src;
            img.classList.remove('lazy');
        });
    }
    
    // ==================== UTILITY FUNCTIONS ====================
    
    // Fungsi untuk menampilkan notifikasi
    window.showNotification = function(message, type = 'info') {
        // Buat elemen notifikasi
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Tambahkan ke body
        document.body.appendChild(notification);
        
        // Tampilkan dengan animasi
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        // Hapus setelah 3 detik
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    };
    
    // Fungsi untuk format tanggal
    window.formatDate = function(date, format = 'short') {
        const options = {
            short: { day: 'numeric', month: 'short', year: 'numeric' },
            long: { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }
        };
        
        return new Date(date).toLocaleDateString('id-ID', options[format]);
    };
    
    // ==================== INITIALIZATION ====================
    console.log('PortalBerita Indonesia - JavaScript loaded successfully');
    
    // Tambahkan kode inisialisasi lainnya di sini
});

// ==================== GLOBAL EVENT LISTENERS ====================

// Event listener untuk error handling
window.addEventListener('error', function(e) {
    console.error('JavaScript Error:', e.error);
});

// Event listener untuk unhandled promise rejections
window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled Promise Rejection:', e.reason);
});

/**
 * ONEBE NEWS - Global JavaScript File
 * Berisi semua fungsi JavaScript yang diperlukan untuk website
 */

document.addEventListener('DOMContentLoaded', function() {
    // Inisialisasi Feather Icons
    if (typeof feather !== 'undefined') {
        feather.replace();
    }
    
    // ==================== MENU HAMBURGER ====================
    const hamburgerMenu = document.querySelector('.hamburger-menu');
    const closeMenu = document.querySelector('.close-menu');
    const mobileNav = document.querySelector('.mobile-nav');
    const overlay = document.querySelector('.overlay');
    
    // Fungsi untuk membuka menu mobile
    function openMobileMenu() {
        if (mobileNav && overlay) {
            mobileNav.classList.add('active');
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }
    
    // Fungsi untuk menutup menu mobile
    function closeMobileMenu() {
        if (mobileNav && overlay) {
            mobileNav.classList.remove('active');
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    }
    
    // Event listeners untuk menu hamburger
    if (hamburgerMenu) {
        hamburgerMenu.addEventListener('click', openMobileMenu);
    }
    
    if (closeMenu) {
        closeMenu.addEventListener('click', closeMobileMenu);
    }
    
    if (overlay) {
        overlay.addEventListener('click', closeMobileMenu);
    }
    
    // ==================== SEARCH BAR ====================
    const searchInput = document.querySelector('.search-bar input');
    
    if (searchInput) {
        // Fungsi untuk melakukan pencarian
        function performSearch() {
            const searchTerm = searchInput.value.trim();
            if (searchTerm) {
                // Ganti dengan URL pencarian yang sesuai
                window.location.href = `search.html?q=${encodeURIComponent(searchTerm)}`;
            }
        }
        
        // Event listener untuk Enter key
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    // ==================== SMOOTH SCROLL ====================
    // Fungsi untuk smooth scrolling ke anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // ==================== UTILITY FUNCTIONS ====================
    
    // Fungsi untuk menampilkan notifikasi
    window.showNotification = function(message, type = 'info') {
        // Buat elemen notifikasi
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Tambahkan ke body
        document.body.appendChild(notification);
        
        // Tampilkan dengan animasi
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        // Hapus setelah 3 detik
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    };
    
    // ==================== INITIALIZATION ====================
    console.log('ONEBE NEWS - JavaScript loaded successfully');
});

// ==================== GLOBAL EVENT LISTENERS ====================

// Event listener untuk error handling
window.addEventListener('error', function(e) {
    console.error('JavaScript Error:', e.error);
});

// Event listener untuk unhandled promise rejections
window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled Promise Rejection:', e.reason);
});