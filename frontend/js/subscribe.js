/**
 * ONEBE NEWS - Subscribe Page Specific JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    
    // FAQ Accordion
    const faqItems = document.querySelectorAll('.faq-item');
    if (faqItems.length > 0) {
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            question.addEventListener('click', () => {
                // Close other open items
                faqItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                    }
                });
                // Toggle current item
                item.classList.toggle('active');
            });
        });
    }

    // Payment Modal
    const paymentModal = document.getElementById('paymentModal');
    const closePaymentModalBtn = document.getElementById('closePaymentModal');
    const cancelPaymentBtn = document.getElementById('cancelPayment');
    const confirmPaymentBtn = document.getElementById('confirmPayment');
    const selectedPlanNameEl = document.getElementById('selectedPlanName');
    const cardDetails = document.getElementById('cardDetails');
    const tierButtons = document.querySelectorAll('.tier-button');

    if (paymentModal && tierButtons.length > 0) {
        // Open modal when tier button is clicked
        tierButtons.forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                const planName = this.getAttribute('data-plan');
                const planPrice = this.getAttribute('data-price');
                selectedPlanNameEl.textContent = `${planName} - ${planPrice}`;
                paymentModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        });

        // Close modal function
        function closePaymentModalFunc() {
            paymentModal.classList.remove('active');
            document.body.style.overflow = '';
            // Reset form
            document.querySelectorAll('.payment-method').forEach(method => {
                method.classList.remove('selected');
            });
            if (cardDetails) cardDetails.classList.remove('active');
            // Reset card form fields
            const cardNumber = document.getElementById('cardNumber');
            const expiryDate = document.getElementById('expiryDate');
            const cvv = document.getElementById('cvv');
            const cardName = document.getElementById('cardName');
            if(cardNumber) cardNumber.value = '';
            if(expiryDate) expiryDate.value = '';
            if(cvv) cvv.value = '';
            if(cardName) cardName.value = '';
        }

        if (closePaymentModalBtn) closePaymentModalBtn.addEventListener('click', closePaymentModalFunc);
        if (cancelPaymentBtn) cancelPaymentBtn.addEventListener('click', closePaymentModalFunc);
        
        paymentModal.addEventListener('click', (e) => {
            if (e.target === paymentModal) {
                closePaymentModalFunc();
            }
        });

        // Payment method selection
        const paymentMethods = document.querySelectorAll('.payment-method');
        paymentMethods.forEach(method => {
            method.addEventListener('click', function() {
                paymentMethods.forEach(m => m.classList.remove('selected'));
                this.classList.add('selected');
                const radio = this.querySelector('.payment-method-radio');
                if (radio) radio.checked = true;

                const selectedMethod = this.getAttribute('data-method');
                if (selectedMethod === 'card' && cardDetails) {
                    cardDetails.classList.add('active');
                } else if (cardDetails) {
                    cardDetails.classList.remove('active');
                }
            });
        });

        // Confirm payment
        if (confirmPaymentBtn) {
            confirmPaymentBtn.addEventListener('click', function() {
                const selectedMethod = document.querySelector('.payment-method.selected');
                if (!selectedMethod) {
                    alert('Please select a payment method');
                    return;
                }
                const methodType = selectedMethod.getAttribute('data-method');
                if (methodType === 'card') {
                    const cardNumber = document.getElementById('cardNumber')?.value;
                    const expiryDate = document.getElementById('expiryDate')?.value;
                    const cvv = document.getElementById('cvv')?.value;
                    const cardName = document.getElementById('cardName')?.value;
                    if (!cardNumber || !expiryDate || !cvv || !cardName) {
                        alert('Please fill in all card details');
                        return;
                    }
                }
                // Simulate payment processing
                this.textContent = 'Processing...';
                this.disabled = true;
                setTimeout(() => {
                    alert('Payment successful! Thank you for your subscription.');
                    closePaymentModalFunc();
                    this.textContent = 'Complete Payment';
                    this.disabled = false;
                }, 2000);
            });
        }

        // Format card number input
        const cardNumberInput = document.getElementById('cardNumber');
        if (cardNumberInput) {
            cardNumberInput.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\s/g, '');
                let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
                e.target.value = formattedValue;
            });
        }

        // Format expiry date input
        const expiryDateInput = document.getElementById('expiryDate');
        if (expiryDateInput) {
            expiryDateInput.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length >= 2) {
                    value = value.slice(0, 2) + '/' + value.slice(2, 4);
                }
                e.target.value = value;
            });
        }

        // Only allow numbers for CVV
        const cvvInput = document.getElementById('cvv');
        if (cvvInput) {
            cvvInput.addEventListener('input', function(e) {
                e.target.value = e.target.value.replace(/\D/g, '');
            });
        }
    }
    
    console.log('ONEBE NEWS - Subscribe Page JavaScript loaded');
});