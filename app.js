class PasswordStore {
            constructor() {
                this.passwords = this.loadPasswords();
                this.initializeEventListeners();
                this.renderPasswords();
                this.updateTotalCount();
            }

            initializeEventListeners() {
                // Form submission
                document.getElementById('passwordForm').addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.addPassword();
                });

                // Search functionality
                document.getElementById('searchInput').addEventListener('input', (e) => {
                    this.searchPasswords(e.target.value);
                });

                // Password visibility toggles
                document.getElementById('toggleFormPassword').addEventListener('click', () => {
                    this.togglePasswordVisibility('password', 'toggleFormPassword');
                });

                document.getElementById('toggleEditPassword').addEventListener('click', () => {
                    this.togglePasswordVisibility('editPassword', 'toggleEditPassword');
                });

                // Modal controls
                document.getElementById('closeModal').addEventListener('click', () => {
                    this.closeModal();
                });

                document.getElementById('cancelEdit').addEventListener('click', () => {
                    this.closeModal();
                });

                document.getElementById('editForm').addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.updatePassword();
                });

                // Close modal on outside click
                document.getElementById('editModal').addEventListener('click', (e) => {
                    if (e.target.id === 'editModal') {
                        this.closeModal();
                    }
                });
            }

            loadPasswords() {
                const stored = localStorage.getItem('passwordStore');
                return stored ? JSON.parse(stored) : [];
            }

            savePasswords() {
                localStorage.setItem('passwordStore', JSON.stringify(this.passwords));
            }

            addPassword() {
                const websiteName = document.getElementById('websiteName').value.trim();
                const websiteUrl = document.getElementById('websiteUrl').value.trim();
                const password = document.getElementById('password').value;

                if (!websiteName || !websiteUrl || !password) {
                    this.showNotification('Please fill in all fields', 'error');
                    return;
                }

                const now = new Date();
                const passwordEntry = {
                    id: Date.now(),
                    websiteName,
                    websiteUrl,
                    password,
                    date: now.toLocaleDateString(),
                    time: now.toLocaleTimeString(),
                    day: now.toLocaleDateString('en-US', { weekday: 'long' }),
                    timestamp: now.getTime()
                };

                this.passwords.unshift(passwordEntry);
                this.savePasswords();
                this.renderPasswords();
                this.updateTotalCount();
                
                // Reset form
                document.getElementById('passwordForm').reset();
                this.showNotification('Password saved successfully!', 'success');
            }

            renderPasswords(passwordsToRender = this.passwords) {
                const tbody = document.getElementById('passwordTableBody');
                const emptyState = document.getElementById('emptyState');

                if (passwordsToRender.length === 0) {
                    tbody.innerHTML = '';
                    emptyState.classList.remove('hidden');
                    return;
                }

                emptyState.classList.add('hidden');
                
                tbody.innerHTML = passwordsToRender.map((password, index) => `
                    <tr class="hover:bg-gray-50 transition-colors duration-150">
                        <td class="px-4 py-3 text-sm text-gray-900">${index + 1}</td>
                        <td class="px-4 py-3 text-sm font-medium text-gray-900">${this.escapeHtml(password.websiteName)}</td>
                        <td class="px-4 py-3 text-sm text-blue-600">
                            <a href="${password.websiteUrl}" target="_blank" rel="noopener noreferrer" 
                               class="hover:underline flex items-center">
                                <i class="fas fa-external-link-alt mr-1 text-xs"></i>
                                ${this.truncateUrl(password.websiteUrl)}
                            </a>
                        </td>
                        <td class="px-4 py-3 text-sm">
                            <div class="flex items-center">
                                <span class="password-field font-mono" data-password="${this.escapeHtml(password.password)}">
                                    ${'•'.repeat(password.password.length)}
                                </span>
                                <button onclick="passwordStore.toggleTablePassword(this)" 
                                        class="ml-2 text-gray-400 hover:text-gray-600 transition-colors">
                                    <i class="fas fa-eye text-sm"></i>
                                </button>
                            </div>
                        </td>
                        <td class="px-4 py-3 text-sm text-gray-500">${password.date}</td>
                        <td class="px-4 py-3 text-sm text-gray-500">${password.time}</td>
                        <td class="px-4 py-3 text-sm text-gray-500">${password.day}</td>
                        <td class="px-4 py-3 text-sm">
                            <div class="flex space-x-2">
                                <button onclick="passwordStore.editPassword(${password.id})" 
                                        class="text-blue-600 hover:text-blue-800 transition-colors" title="Edit">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button onclick="passwordStore.deletePassword(${password.id})" 
                                        class="text-red-600 hover:text-red-800 transition-colors" title="Delete">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('');
            }

            searchPasswords(query) {
                const filtered = this.passwords.filter(password => 
                    password.websiteName.toLowerCase().includes(query.toLowerCase())
                );
                this.renderPasswords(filtered);
            }

            togglePasswordVisibility(inputId, buttonId) {
                const input = document.getElementById(inputId);
                const button = document.getElementById(buttonId);
                const icon = button.querySelector('i');

                if (input.type === 'password') {
                    input.type = 'text';
                    icon.className = 'fas fa-eye-slash';
                } else {
                    input.type = 'password';
                    icon.className = 'fas fa-eye';
                }
            }

            toggleTablePassword(button) {
                const passwordField = button.previousElementSibling;
                const icon = button.querySelector('i');
                const actualPassword = passwordField.dataset.password;

                if (passwordField.textContent.includes('•')) {
                    passwordField.textContent = actualPassword;
                    icon.className = 'fas fa-eye-slash text-sm';
                } else {
                    passwordField.textContent = '•'.repeat(actualPassword.length);
                    icon.className = 'fas fa-eye text-sm';
                }
            }

            editPassword(id) {
                const password = this.passwords.find(p => p.id === id);
                if (!password) return;

                document.getElementById('editIndex').value = id;
                document.getElementById('editWebsiteName').value = password.websiteName;
                document.getElementById('editWebsiteUrl').value = password.websiteUrl;
                document.getElementById('editPassword').value = password.password;

                document.getElementById('editModal').classList.remove('hidden');
                document.getElementById('editModal').classList.add('flex');
            }

            updatePassword() {
                const id = parseInt(document.getElementById('editIndex').value);
                const websiteName = document.getElementById('editWebsiteName').value.trim();
                const websiteUrl = document.getElementById('editWebsiteUrl').value.trim();
                const password = document.getElementById('editPassword').value;

                if (!websiteName || !websiteUrl || !password) {
                    this.showNotification('Please fill in all fields', 'error');
                    return;
                }

                const index = this.passwords.findIndex(p => p.id === id);
                if (index !== -1) {
                    this.passwords[index] = {
                        ...this.passwords[index],
                        websiteName,
                        websiteUrl,
                        password
                    };

                    this.savePasswords();
                    this.renderPasswords();
                    this.closeModal();
                    this.showNotification('Password updated successfully!', 'success');
                }
            }

            deletePassword(id) {
                if (confirm('Are you sure you want to delete this password? This action cannot be undone.')) {
                    this.passwords = this.passwords.filter(p => p.id !== id);
                    this.savePasswords();
                    this.renderPasswords();
                    this.updateTotalCount();
                    this.showNotification('Password deleted successfully!', 'success');
                }
            }

            closeModal() {
                document.getElementById('editModal').classList.add('hidden');
                document.getElementById('editModal').classList.remove('flex');
            }

            updateTotalCount() {
                document.getElementById('totalCount').textContent = this.passwords.length;
            }

            truncateUrl(url) {
                return url.length > 30 ? url.substring(0, 30) + '...' : url;
            }

            escapeHtml(text) {
                const div = document.createElement('div');
                div.textContent = text;
                return div.innerHTML;
            }

            showNotification(message, type) {
                const notification = document.createElement('div');
                notification.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 transition-all duration-300 transform translate-x-full ${
                    type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                }`;
                notification.innerHTML = `
                    <div class="flex items-center">
                        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} mr-2"></i>
                        ${message}
                    </div>
                `;

                document.body.appendChild(notification);

                // Animate in
                setTimeout(() => {
                    notification.classList.remove('translate-x-full');
                }, 100);

                // Animate out and remove
                setTimeout(() => {
                    notification.classList.add('translate-x-full');
                    setTimeout(() => {
                        document.body.removeChild(notification);
                    }, 300);
                }, 3000);
            }
        }

        // Initialize the password store
        const passwordStore = new PasswordStore();