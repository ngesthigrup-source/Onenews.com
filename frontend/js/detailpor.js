/**
 * ONEBE NEWS - Profile Page Specific JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    // Script untuk tombol close/kembali
    const closeProfileBtn = document.getElementById('close-profile-btn');
    
    if (closeProfileBtn) {
        closeProfileBtn.addEventListener('click', function() {
            // Kembali ke halaman sebelumnya
            window.history.back();
        });
    }
    
    console.log('ONEBE NEWS - Profile Page JavaScript loaded');
});