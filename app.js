document.addEventListener('DOMContentLoaded', function() {
            const passwordInput = document.getElementById('passwordInput');
            const toggleVisibility = document.getElementById('toggleVisibility');
            const strengthProgress = document.getElementById('strengthProgress');
            const vulnerabilityResult = document.getElementById('vulnerabilityResult');
            const leakWarning = document.getElementById('leakWarning');
            const suggestions = document.getElementById('suggestions');
            const generatedPassword = document.getElementById('generatedPassword');
            const copyPassword = document.getElementById('copyPassword');
            const lengthSlider = document.getElementById('lengthSlider');
            const lengthValue = document.getElementById('lengthValue');
            const uppercaseCheck = document.getElementById('uppercaseCheck');
            const numbersCheck = document.getElementById('numbersCheck');
            const symbolsCheck = document.getElementById('symbolsCheck');
            const generatePassword = document.getElementById('generatePassword');
            const tryToolBtn = document.getElementById('tryToolBtn');
            const learnMoreBtn = document.getElementById('learnMoreBtn');
            const finalCtaBtn = document.getElementById('finalCtaBtn');
            
            const commonPasswords = [
                '123456', 'password', '123456789', '12345678', '12345', 
                '1234567', 'admin', 'qwerty', '123123', '111111',
                'password1', '1234', 'admin123', 'letmein', 'welcome',
                'monkey', 'abc123', 'password123', 'adminadmin', 'passw0rd'
            ];
            
            const ctx = document.getElementById('attackChart').getContext('2d');
            const attackChart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: ['Dictionary Attack', 'Hybrid Attack', 'Brute Force'],
                    datasets: [{
                        label: 'Time to Crack (seconds)',
                        data: [0, 0, 0],
                        backgroundColor: [
                            'rgba(255, 99, 132, 0.7)',
                            'rgba(54, 162, 235, 0.7)',
                            'rgba(255, 206, 86, 0.7)'
                        ],
                        borderColor: [
                            'rgba(255, 99, 132, 1)',
                            'rgba(54, 162, 235, 1)',
                            'rgba(255, 206, 86, 1)'
                        ],
                        borderWidth: 1
                    }]
                },
                options: {
                    indexAxis: 'y',
                    scales: {
                        x: {
                            beginAtZero: true,
                            type: 'logarithmic'
                        }
                    },
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    let value = context.raw;
                                    if (value >= 31536000) {
                                        return (value / 31536000).toFixed(1) + ' years';
                                    } else if (value >= 86400) {
                                        return (value / 86400).toFixed(1) + ' days';
                                    } else if (value >= 3600) {
                                        return (value / 3600).toFixed(1) + ' hours';
                                    } else if (value >= 60) {
                                        return (value / 60).toFixed(1) + ' minutes';
                                    } else {
                                        return value.toFixed(1) + ' seconds';
                                    }
                                }
                            }
                        }
                    }
                }
            });
            
            passwordInput.addEventListener('input', analyzePassword);
            toggleVisibility.addEventListener('click', togglePasswordVisibility);
            copyPassword.addEventListener('click', copyGeneratedPassword);
            lengthSlider.addEventListener('input', updateLengthValue);
            generatePassword.addEventListener('click', generateNewPassword);
            tryToolBtn.addEventListener('click', scrollToDemo);
            learnMoreBtn.addEventListener('click', scrollToFeatures);
            finalCtaBtn.addEventListener('click', scrollToDemo);
            
            function analyzePassword() {
                const password = passwordInput.value;
                
                if (password.length === 0) {
                    resetAnalysis();
                    return;
                }
                
                const strength = calculatePasswordStrength(password);
                updateStrengthMeter(strength.score, strength.label);
                
                const isCommon = commonPasswords.includes(password.toLowerCase());
                leakWarning.style.display = isCommon ? 'flex' : 'none';
                
                updateCrackTimes(password);
                
                provideSuggestions(strength);
            }
            
            function calculatePasswordStrength(password) {
                let score = 0;
                let feedback = [];
                
                if (password.length >= 8) score += 1;
                if (password.length >= 12) score += 1;
                if (password.length >= 16) score += 1;
                
                if (/[A-Z]/.test(password)) score += 1; 
                if (/[0-9]/.test(password)) score += 1;
                if (/[^A-Za-z0-9]/.test(password)) score += 1; 
                
                if (/(.)\1{2,}/.test(password)) score -= 1; 
                if (/123|abc|qwerty|asdf/.test(password.toLowerCase())) score -= 1; 
                
                score = Math.max(0, Math.min(score, 5));
                
                let label;
                if (score <= 1) label = "Very Weak";
                else if (score === 2) label = "Weak";
                else if (score === 3) label = "Moderate";
                else if (score === 4) label = "Strong";
                else label = "Very Strong";
                
                if (password.length < 8) feedback.push("Use at least 8 characters");
                if (!/[A-Z]/.test(password)) feedback.push("Add uppercase letters");
                if (!/[0-9]/.test(password)) feedback.push("Include numbers");
                if (!/[^A-Za-z0-9]/.test(password)) feedback.push("Add special characters");
                if (/(.)\1{2,}/.test(password)) feedback.push("Avoid repeated characters");
                if (/123|abc|qwerty|asdf/.test(password.toLowerCase())) feedback.push("Avoid common sequences");
                
                return {
                    score: score,
                    label: label,
                    feedback: feedback
                };
            }
            
            function updateStrengthMeter(score, label) {
                const percentage = (score / 5) * 100;
                strengthProgress.style.width = `${percentage}%`;
                
                if (score <= 1) {
                    strengthProgress.style.backgroundColor = '#e74c3c'; 
                } else if (score === 2) {
                    strengthProgress.style.backgroundColor = '#e67e22'; 
                } else if (score === 3) {
                    strengthProgress.style.backgroundColor = '#f1c40f'; 
                } else if (score === 4) {
                    strengthProgress.style.backgroundColor = '#2ecc71'; 
                } else {
                    strengthProgress.style.backgroundColor = '#27ae60'; 
                }
                
                vulnerabilityResult.innerHTML = `<i class="fas fa-shield-alt"></i> Password Strength: ${label}`;
            }
            
            function updateCrackTimes(password) {
                const entropy = calculateEntropy(password);
                
                
                
                const dictTime = Math.pow(2, entropy * 0.5) / 1000; 
                const hybridTime = Math.pow(2, entropy * 0.75) / 1000000;
                const bruteTime = Math.pow(2, entropy) / 1000000000;
                
                attackChart.data.datasets[0].data = [dictTime, hybridTime, bruteTime];
                attackChart.update();
            }
            
            function calculateEntropy(password) {
                let charsetSize = 0;
                if (/[a-z]/.test(password)) charsetSize += 26; 
                if (/[A-Z]/.test(password)) charsetSize += 26; 
                if (/[0-9]/.test(password)) charsetSize += 10; 
                if (/[^A-Za-z0-9]/.test(password)) charsetSize += 32; 
                
                if (charsetSize === 0) charsetSize = 26;
                
                return Math.log2(Math.pow(charsetSize, password.length));
            }
            
            function provideSuggestions(strength) {
                if (strength.feedback.length === 0) {
                    suggestions.innerHTML = `
                        <p><i class="fas fa-check-circle" style="color:#27ae60"></i> Your password is strong! Good job!</p>
                    `;
                    return;
                }
                
                let suggestionsHTML = '<p>Suggestions to improve your password:</p><ul>';
                strength.feedback.forEach(item => {
                    suggestionsHTML += `<li><i class="fas fa-lightbulb" style="color:#f1c40f"></i> ${item}</li>`;
                });
                suggestionsHTML += '</ul>';
                
                suggestions.innerHTML = suggestionsHTML;
            }
            
            function resetAnalysis() {
                strengthProgress.style.width = '0%';
                vulnerabilityResult.innerHTML = '<i class="fas fa-info-circle"></i> Start typing to see analysis...';
                leakWarning.style.display = 'none';
                suggestions.innerHTML = '<p>Start typing to get personalized suggestions...</p>';
                
                attackChart.data.datasets[0].data = [0, 0, 0];
                attackChart.update();
            }
            
            function togglePasswordVisibility() {
                if (passwordInput.type === 'password') {
                    passwordInput.type = 'text';
                    toggleVisibility.innerHTML = '<i class="fas fa-eye-slash"></i>';
                } else {
                    passwordInput.type = 'password';
                    toggleVisibility.innerHTML = '<i class="fas fa-eye"></i>';
                }
            }
            
            function updateLengthValue() {
                lengthValue.textContent = lengthSlider.value;
            }
            
            function generateNewPassword() {
                const length = parseInt(lengthSlider.value);
                const includeUppercase = uppercaseCheck.checked;
                const includeNumbers = numbersCheck.checked;
                const includeSymbols = symbolsCheck.checked;
                
                const lowercase = 'abcdefghijklmnopqrstuvwxyz';
                const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
                const numbers = '0123456789';
                const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
                
                let charset = lowercase;
                if (includeUppercase) charset += uppercase;
                if (includeNumbers) charset += numbers;
                if (includeSymbols) charset += symbols;
                
                let password = '';
                for (let i = 0; i < length; i++) {
                    const randomIndex = Math.floor(Math.random() * charset.length);
                    password += charset[randomIndex];
                }
                
                generatedPassword.textContent = password;
            }
            
            function copyGeneratedPassword() {
                const password = generatedPassword.textContent;
                if (password === 'Click generate to create a password') {
                    return;
                }
                
                navigator.clipboard.writeText(password).then(() => {
                    const originalText = copyPassword.innerHTML;
                    copyPassword.innerHTML = '<i class="fas fa-check"></i> Copied!';
                    
                    setTimeout(() => {
                        copyPassword.innerHTML = originalText;
                    }, 2000);
                });
            }
            
            function scrollToDemo() {
                document.getElementById('demoSection').scrollIntoView({ 
                    behavior: 'smooth' 
                });
            }
            
            function scrollToFeatures() {
                document.querySelector('.features').scrollIntoView({ 
                    behavior: 'smooth' 
                });
            }
            
            updateLengthValue();
            generateNewPassword();
        });