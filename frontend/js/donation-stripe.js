/**
 * Stripe Payment Integration untuk Donasi
 */

// Initialize Stripe (load from window untuk publik key dari backend)
let stripe = null;
let elements = null;
let cardElement = null;

async function initializeStripe() {
    if (!stripe) {
        // Fetch public key dari backend atau set hardcoded untuk development
        const stripePublicKey = window.STRIPE_PUBLIC_KEY || 'pk_test_YOUR_KEY_HERE';
        stripe = Stripe(stripePublicKey);
        elements = stripe.elements();
        cardElement = elements.create('card');
    }
}

document.addEventListener('DOMContentLoaded', async function() {
    await initializeStripe();
    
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
            fullNameInput.value = '';
            fullNameInput.disabled = true;
            fullNameInput.style.backgroundColor = '#e9ecef';
        } else {
            fullNameInput.disabled = false;
            fullNameInput.style.backgroundColor = '#ffffff';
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
        
        if (customAmountInput.value) {
            amount = 'Rp ' + parseInt(customAmountInput.value).toLocaleString('id-ID');
        } else {
            const activeButton = document.querySelector('.amount-btn.active');
            if (activeButton) {
                amount = 'Rp ' + parseInt(activeButton.textContent.replace(',', '')).toLocaleString('id-ID');
            }
        }
        
        donationDetails.textContent = `${donationType === 'once' ? 'One Time' : 'Monthly'} - ${amount}`;
        paymentModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });
    
    // Close payment modal
    function closePaymentModalFunc() {
        paymentModal.classList.remove('active');
        document.body.style.overflow = '';
        
        document.querySelectorAll('.payment-method').forEach(method => {
            method.classList.remove('selected');
        });
        cardDetails.classList.remove('active');
        if (cardElement) {
            cardElement.unmount();
            cardElement = elements.create('card');
        }
    }
    
    closePaymentModal.addEventListener('click', closePaymentModalFunc);
    cancelPayment.addEventListener('click', closePaymentModalFunc);
    
    // Payment method selection
    const paymentMethods = document.querySelectorAll('.payment-method');
    
    paymentMethods.forEach(method => {
        method.addEventListener('click', function() {
            paymentMethods.forEach(m => m.classList.remove('selected'));
            this.classList.add('selected');
            
            const radio = this.querySelector('.payment-method-radio');
            radio.checked = true;
            
            const selectedMethod = this.getAttribute('data-method');
            if (selectedMethod === 'card') {
                cardDetails.classList.add('active');
                if (cardElement && !cardElement._parent) {
                    cardElement.mount('#card-element');
                }
            } else {
                cardDetails.classList.remove('active');
                if (cardElement && cardElement._parent) {
                    cardElement.unmount();
                }
            }
        });
    });
    
    // Confirm payment - akan dihandle di Stripe Elements section
    confirmPayment.addEventListener('click', async function() {
        const selectedMethod = document.querySelector('.payment-method.selected');
        
        if (!selectedMethod) {
            alert('Please select a payment method');
            return;
        }
        
        const methodType = selectedMethod.getAttribute('data-method');
        
        // Validate input
        const fullName = document.getElementById('full-name').value;
        const email = document.getElementById('email').value;
        const isAnonymous = document.getElementById('donate-anonymously').checked;
        
        if (!isAnonymous && !fullName) {
            alert('Please enter your name');
            return;
        }
        
        if (!email) {
            alert('Please enter your email');
            return;
        }
        
        // Get amount
        let amountInCents;
        if (customAmountInput.value) {
            amountInCents = parseInt(customAmountInput.value) * 100;
        } else {
            const activeButton = document.querySelector('.amount-btn.active');
            amountInCents = parseInt(activeButton.textContent.replace(/,/g, '')) * 100;
        }
        
        const donationType = document.querySelector('input[name="donation_type"]:checked').value;
        
        this.textContent = 'Processing...';
        this.disabled = true;
        
        try {
            if (methodType === 'card') {
                // Create payment intent via backend
                const intentResponse = await fetch('/api/payments/donation/create-intent', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        amount: amountInCents,
                        donor_email: email,
                        donor_name: fullName,
                        donation_type: donationType,
                        is_anonymous: isAnonymous,
                        currency: 'usd'
                    })
                });
                
                if (!intentResponse.ok) {
                    throw new Error('Failed to create payment intent');
                }
                
                const intentData = await intentResponse.json();
                
                if (!intentData.success) {
                    throw new Error(intentData.message);
                }
                
                // Confirm payment with Stripe
                const result = await stripe.confirmCardPayment(intentData.clientSecret, {
                    payment_method: {
                        card: cardElement,
                        billing_details: {
                            name: fullName,
                            email: email
                        }
                    }
                });
                
                if (result.error) {
                    alert('Payment failed: ' + result.error.message);
                } else if (result.paymentIntent.status === 'succeeded') {
                    alert('Thank you for your donation! Your support helps us continue delivering quality journalism.');
                    closePaymentModalFunc();
                    donationForm.reset();
                    amountButtons.forEach(btn => btn.classList.remove('active'));
                    amountButtons[1].classList.add('active');
                }
            } else {
                // Handle other payment methods (simplified)
                alert('Thank you for your donation! Please complete the payment on the next screen.');
                closePaymentModalFunc();
            }
        } catch (error) {
            alert('Error processing payment: ' + error.message);
        } finally {
            this.textContent = 'Complete Donation';
            this.disabled = false;
        }
    });
});
