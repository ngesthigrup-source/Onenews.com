/*
 * ONEBE NEWS - Global JavaScript File
 * Berisi semua fungsi JavaScript yang diperlukan untuk SELURUH website
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('Global script (script.js) loaded successfully.');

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

    // Menutup menu saat tombol ESC ditekan
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && mobileNav && mobileNav.classList.contains('active')) {
            closeMobileMenu();
        }
    });
    
    // Menutup menu saat ukuran layar berubah ke desktop (jika hamburger disembunyikan)
    // Catatan: Ini mungkin tidak perlu jika hamburger tetap ada di desktop
    // window.addEventListener('resize', function() {
    //     if (window.innerWidth > 992 && mobileNav && mobileNav.classList.contains('active')) {
    //         closeMobileMenu();
    //     }
    // });
    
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

    // ... Anda bisa menambahkan fungsi global lainnya di sini ...
});