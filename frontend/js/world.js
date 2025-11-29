document.addEventListener('DOMContentLoaded', function() {
    console.log('Video page script loaded.');
    
    // Kode di sini adalah untuk interaksi khusus halaman video.
    // Namun, karena form newsletter dan menu hamburger ada di semua halaman,
    // kode tersebut sebaiknya dipindahkan ke file JS global (js/script.js).
    
    // Logika untuk form newsletter (contoh jika ingin tetap di sini)
    const newsletterForm = document.getElementById('newsletter-form');
    const notification = document.getElementById('notification');
    
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('newsletter-email').value;
            
            // Fungsi validasi email sederhana
            function validateEmail(email) {
                const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
                return re.test(String(email).toLowerCase());
            }

            if (!validateEmail(email)) {
                showNotification('Please enter a valid email address');
                return;
            }
            
            showNotification('Thank you for subscribing to our newsletter!');
            newsletterForm.reset();
        });
        
        // Fungsi untuk menampilkan notifikasi
        function showNotification(message) {
            notification.textContent = message;
            notification.classList.add('show');
            
            setTimeout(function() {
                notification.classList.remove('show');
            }, 3000);
        }
    }
});