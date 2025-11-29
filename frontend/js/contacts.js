// JavaScript Khusus untuk Halaman Kontak
// PERINGATAN: Jangan menambahkan fungsi untuk header atau footer di file ini!
// File ini khusus untuk konten di dalam <main> pada halaman kontak

document.addEventListener('DOMContentLoaded', function() {
    // Handle contact form submission
    const contactForm = document.getElementById('contact-form');
    const successMessage = document.getElementById('success-message');
    const submitBtn = document.getElementById('submit-btn');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Basic form validation
            let isValid = true;
            const formInputs = contactForm.querySelectorAll('.form-control');
            
            formInputs.forEach(input => {
                const errorMessage = input.nextElementSibling;
                
                if (!input.value.trim()) {
                    input.classList.add('error');
                    errorMessage.style.display = 'block';
                    isValid = false;
                } else if (input.type === 'email' && !validateEmail(input.value)) {
                    input.classList.add('error');
                    errorMessage.style.display = 'block';
                    isValid = false;
                } else {
                    input.classList.remove('error');
                    errorMessage.style.display = 'none';
                }
            });
            
            if (isValid) {
                // Simulate form submission
                const originalText = submitBtn.textContent;
                submitBtn.textContent = 'Sending...';
                submitBtn.disabled = true;
                
                setTimeout(() => {
                    successMessage.style.display = 'block';
                    contactForm.reset();
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                    
                    // Hide success message after 5 seconds
                    setTimeout(() => {
                        successMessage.style.display = 'none';
                    }, 5000);
                }, 1500);
            }
        });
    }
    
    // Handle newsletter form submission
    const newsletterForm = document.getElementById('newsletter-form');
    const footerNewsletterForm = document.getElementById('footer-newsletter-form');
    
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleNewsletterSubmission(this);
        });
    }
    
    if (footerNewsletterForm) {
        footerNewsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleNewsletterSubmission(this);
        });
    }
    
    function handleNewsletterSubmission(form) {
        const emailInput = form.querySelector('input[type="email"]');
        const button = form.querySelector('button');
        const originalText = button.textContent;
        
        if (!validateEmail(emailInput.value)) {
            emailInput.classList.add('error');
            return;
        }
        
        button.textContent = 'Subscribing...';
        button.disabled = true;
        
        setTimeout(() => {
            // Create success message
            const successMsg = document.createElement('div');
            successMsg.className = 'success-message';
            successMsg.textContent = 'Thank you for subscribing to our newsletter!';
            successMsg.style.display = 'block';
            
            form.parentNode.insertBefore(successMsg, form);
            form.reset();
            button.textContent = originalText;
            button.disabled = false;
            
            // Hide success message after 5 seconds
            setTimeout(() => {
                successMsg.style.display = 'none';
            }, 5000);
        }, 1500);
    }
    
    // Email validation function
    function validateEmail(email) {
        const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(String(email).toLowerCase());
    }
    
    // Remove error class on input
    const formInputs = document.querySelectorAll('.form-control');
    formInputs.forEach(input => {
        input.addEventListener('input', function() {
            if (this.value.trim()) {
                this.classList.remove('error');
                this.nextElementSibling.style.display = 'none';
            }
        });
    });
    
    // Animasi untuk contact sections saat scroll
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
    
    // Apply observer to contact sections
    document.querySelectorAll('.contact-section').forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });
});