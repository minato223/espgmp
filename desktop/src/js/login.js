const { ipcRenderer } = require('electron');

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        try {
            // Désactiver le formulaire pendant la connexion
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Connexion...';

            const result = await ipcRenderer.invoke('login', { username, password });

            if (result.success) {
                // Rediriger vers la page des employés
                window.location.href = 'employees.html';
            } else {
                showError(result.message || 'Erreur de connexion');
            }
        } catch (error) {
            console.error('Erreur lors de la connexion:', error);
            showError('Erreur technique lors de la connexion');
        } finally {
            // Réactiver le formulaire
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Se connecter';
        }
    });

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';

        // Masquer le message après 5 secondes
        setTimeout(() => {
            errorMessage.style.display = 'none';
        }, 5000);
    }

    // Focus automatique sur le champ username
    document.getElementById('username').focus();
});