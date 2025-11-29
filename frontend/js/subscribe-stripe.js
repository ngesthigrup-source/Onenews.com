/**
 * Stripe Payment Integration untuk Subscription
 */

let stripe = null;
let elements = null;
let cardElement = null;

async function initializeStripe() {
    if (!stripe) {
        const stripePublicKey = window.STRIPE_PUBLIC_KEY || 'pk_test_YOUR_KEY_HERE';
        stripe = Stripe(stripePublicKey);
        elements = stripe.elements();
        cardElement = elements.create('card');
    }
}

document.addEventListener('DOMContentLoaded', async function() {
    await initializeStripe();
    
    // FAQ Accordion
    const faqItems = document.querySelectorAll('.faq-item');
    if (faqItems.length > 0) {
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            question.addEventListener('click', () => {
                faqItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                    }
                });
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
        let selectedPlan = null;
        
        // Open modal when tier button is clicked
        tierButtons.forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                const planName = this.getAttribute('data-plan');
                const planPrice = this.getAttribute('data-price');
                selectedPlan = { name: planName, price: planPrice };
                selectedPlanNameEl.textContent = `${planName} - ${planPrice}`;
                paymentModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        });

        // Close modal function
        function closePaymentModalFunc() {
            paymentModal.classList.remove('active');
            document.body.style.overflow = '';
            document.querySelectorAll('.payment-method').forEach(method => {
                method.classList.remove('selected');
            });
            if (cardDetails) cardDetails.classList.remove('active');
            if (cardElement && cardElement._parent) {
                cardElement.unmount();
                cardElement = elements.create('card');
            }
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
                    if (cardElement && !cardElement._parent) {
                        cardElement.mount('#card-element');
                    }
                } else if (cardDetails) {
                    cardDetails.classList.remove('active');
                    if (cardElement && cardElement._parent) {
                        cardElement.unmount();
                    }
                }
            });
        });

        // Confirm payment
        if (confirmPaymentBtn) {
            confirmPaymentBtn.addEventListener('click', async function() {
                const selectedMethod = document.querySelector('.payment-method.selected');
                if (!selectedMethod) {
                    alert('Please select a payment method');
                    return;
                }
                
                const methodType = selectedMethod.getAttribute('data-method');
                
                // Get subscriber info
                const subscriberName = prompt('Enter your name:');
                if (!subscriberName) return;
                
                const subscriberEmail = prompt('Enter your email:');
                if (!subscriberEmail) return;
                
                if (!selectedPlan) {
                    alert('Please select a plan');
                    return;
                }
                
                this.textContent = 'Processing...';
                this.disabled = true;
                
                try {
                    if (methodType === 'card') {
                        // Create subscription intent via backend
                        const intentResponse = await fetch('/api/payments/subscription/create-intent', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                plan: selectedPlan.name,
                                subscriber_email: subscriberEmail,
                                subscriber_name: subscriberName,
                                currency: 'usd'
                            })
                        });
                        
                        if (!intentResponse.ok) {
                            throw new Error('Failed to create subscription intent');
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
                                    name: subscriberName,
                                    email: subscriberEmail
                                }
                            }
                        });
                        
                        if (result.error) {
                            alert('Payment failed: ' + result.error.message);
                        } else if (result.paymentIntent.status === 'succeeded') {
                            alert('Payment successful! Thank you for your subscription. Check your email for confirmation.');
                            closePaymentModalFunc();
                        }
                    } else {
                        alert('Thank you for subscribing! Please complete payment via ' + methodType);
                        closePaymentModalFunc();
                    }
                } catch (error) {
                    alert('Error processing subscription: ' + error.message);
                } finally {
                    this.textContent = 'Complete Payment';
                    this.disabled = false;
                }
            });
        }
    }
});
