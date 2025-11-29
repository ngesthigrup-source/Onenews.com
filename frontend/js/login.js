 document.addEventListener('DOMContentLoaded', function() {
            // Initialize Feather Icons
            feather.replace();

            const passwordToggle = document.getElementById('password-toggle');
            const passwordInput = document.getElementById('password');
            const loginForm = document.getElementById('login-form');
            const loginBtn = document.getElementById('login-btn');
            const closeBtn = document.getElementById('close-btn');
            
            // Toggle password visibility
            passwordToggle.addEventListener('click', function() {
                const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                passwordInput.setAttribute('type', type);
                
                // Toggle Feather icon
                if (type === 'text') {
                    passwordToggle.setAttribute('data-feather', 'eye-off');
                } else {
                    passwordToggle.setAttribute('data-feather', 'eye');
                }
                feather.replace();
            });
            
            // Handle form submission
            loginForm.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const email = document.getElementById('email').value;
                const password = document.getElementById('password').value;
                
                if (email && password) {
                    // Tampilkan loading state
                    loginBtn.classList.add('loading');
                    loginBtn.disabled = true;
                    
                    // Simulasi proses login
                    setTimeout(() => {
                        // Sembunyikan loading state
                        loginBtn.classList.remove('loading');
                        loginBtn.disabled = false;
                        
                        // Tampilkan pesan sukses
                        alert(`Login successful! Welcome back, ${email}.`);
                        
                        // Redirect ke halaman utama setelah login berhasil
                        // window.location.href = 'index.html'; 
                    }, 2000);
                } else {
                    alert('Email and password must be filled.');
                }
            });
            
            // Handle close button click
            closeBtn.addEventListener('click', function() {
                // Option 1: Go back to previous page
                window.history.back();
                
                // Option 2: Redirect to home page
                // window.location.href = 'index.html';
                
                // Option 3: Close the window (only works if the window was opened by JavaScript)
                // window.close();
            });
            
            // Animasi input focus
            const formControls = document.querySelectorAll('.form-control');
            formControls.forEach(control => {
                control.addEventListener('focus', function() {
                    this.parentElement.style.transform = 'scale(1.02)';
                    this.parentElement.style.transition = 'transform 0.3s';
                });
                
                control.addEventListener('blur', function() {
                    this.parentElement.style.transform = 'scale(1)';
                });
            });
        });