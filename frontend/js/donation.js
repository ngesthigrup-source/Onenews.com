// JavaScript Khusus untuk Halaman Donasi
// PERINGATAN: Jangan menambahkan fungsi untuk header atau footer di file ini!
// File ini khusus untuk konten di dalam <main> pada halaman donasi

document.addEventListener('DOMContentLoaded', function() {
    // Fungsionalitas Tombol Jumlah Donasi
    const amountButtons = document.querySelectorAll('.amount-btn');
    const customAmountInput = document.getElementById('custom-amount');
    
    amountButtons.forEach(button => {
        button.addEventListener('click', () => {
            amountButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            customAmountInput.value = '';
        });
    });
    
    // Custom amount input
    customAmountInput.addEventListener('input', function() {
        if (this.value) {
            amountButtons.forEach(btn => btn.classList.remove('active'));
        }
    });

    // Fungsionalitas Opsi Donasi Anonim
    const anonymousCheckbox = document.getElementById('donate-anonymously');
    const fullNameInput = document.getElementById('full-name');

    anonymousCheckbox.addEventListener('change', function() {
        if (this.checked) {
            // If checked, empty and disable name input
            fullNameInput.value = '';
            fullNameInput.disabled = true;
            fullNameInput.style.backgroundColor = '#e9ecef'; // Give visual indicator
        } else {
            // If not checked, re-enable name input
            fullNameInput.disabled = false;
            fullNameInput.style.backgroundColor = '#ffffff'; // Return color
        }
    });
    
    // Payment modal functionality
    const donationForm = document.getElementById('donation-form');
    const paymentModal = document.getElementById('paymentModal');
    const closePaymentModal = document.getElementById('closePaymentModal');
    const cancelPayment = document.getElementById('cancelPayment');
    const confirmPayment = document.getElementById('confirmPayment');
    const donationDetails = document.getElementById('donationDetails');
    const cardDetails = document.getElementById('cardDetails');
    
    // Donation form submission
    donationForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get donation details
        const donationType = document.querySelector('input[name="donation_type"]:checked').value;
        let amount = '';
        
        // Check if custom amount is filled
        if (customAmountInput.value) {
            amount = 'Rp ' + parseInt(customAmountInput.value).toLocaleString('id-ID');
        } else {
            // Get active button
            const activeButton = document.querySelector('.amount-btn.active');
            if (activeButton) {
                amount = 'Rp ' + parseInt(activeButton.textContent.replace(',', '')).toLocaleString('id-ID');
            }
        }
        
        // Update donation details
        donationDetails.textContent = `${donationType === 'once' ? 'One Time' : 'Monthly'} - ${amount}`;
        
        // Show payment modal
        paymentModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });
    
    // Close payment modal
    function closePaymentModalFunc() {
        paymentModal.classList.remove('active');
        document.body.style.overflow = '';
        
        // Reset form
        document.querySelectorAll('.payment-method').forEach(method => {
            method.classList.remove('selected');
        });
        cardDetails.classList.remove('active');
        document.getElementById('cardNumber').value = '';
        document.getElementById('expiryDate').value = '';
        document.getElementById('cvv').value = '';
        document.getElementById('cardName').value = '';
    }
    
    closePaymentModal.addEventListener('click', closePaymentModalFunc);
    cancelPayment.addEventListener('click', closePaymentModalFunc);
    
    // Payment method selection
    const paymentMethods = document.querySelectorAll('.payment-method');
    
    paymentMethods.forEach(method => {
        method.addEventListener('click', function() {
            // Remove selected class from all methods
            paymentMethods.forEach(m => m.classList.remove('selected'));
            
            // Add selected class to clicked method
            this.classList.add('selected');
            
            // Check radio button
            const radio = this.querySelector('.payment-method-radio');
            radio.checked = true;
            
            // Show/hide card details based on selection
            const selectedMethod = this.getAttribute('data-method');
            if (selectedMethod === 'card') {
                cardDetails.classList.add('active');
            } else {
                cardDetails.classList.remove('active');
            }
        });
    });
    
    // Confirm payment
    confirmPayment.addEventListener('click', function() {
        const selectedMethod = document.querySelector('.payment-method.selected');
        
        if (!selectedMethod) {
            alert('Please select a payment method');
            return;
        }
        
        const methodType = selectedMethod.getAttribute('data-method');
        
        if (methodType === 'card') {
            const cardNumber = document.getElementById('cardNumber').value;
            const expiryDate = document.getElementById('expiryDate').value;
            const cvv = document.getElementById('cvv').value;
            const cardName = document.getElementById('cardName').value;
            
            if (!cardNumber || !expiryDate || !cvv || !cardName) {
                alert('Please fill in all card details');
                return;
            }
        }
        
        // Simulate payment processing
        this.textContent = 'Processing...';
        this.disabled = true;
        
        setTimeout(() => {
            alert('Thank you for your donation! Your support helps us continue delivering quality journalism.');
            closePaymentModalFunc();
            this.textContent = 'Complete Donation';
            this.disabled = false;
            
            // Reset donation form
            donationForm.reset();
            amountButtons.forEach(btn => btn.classList.remove('active'));
            amountButtons[1].classList.add('active'); // Set default to 100,000
        }, 2000);
    });
    
    // Format card number input
    document.getElementById('cardNumber').addEventListener('input', function(e) {
        let value = e.target.value.replace(/\s/g, '');
        let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
        e.target.value = formattedValue;
    });
    
    // Format expiry date input
    document.getElementById('expiryDate').addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.slice(0, 2) + '/' + value.slice(2, 4);
        }
        e.target.value = value;
    });
    
    // Only allow numbers for CVV
    document.getElementById('cvv').addEventListener('input', function(e) {
        e.target.value = e.target.value.replace(/\D/g, '');
    });
    
    // Animasi untuk donation sections saat scroll
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Apply observer to donation sections
    document.querySelectorAll('.donation-form-section, .info-card').forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });
});