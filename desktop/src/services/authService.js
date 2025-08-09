const { post, del } = require("./apiClient");
const { ipcRenderer } = require('electron');

/**
 * @typedef {Object} LoginResponse
 * @property {string} token - Le token JWT d'authentification
 * @property {string} refresh_token - Le token de rafraîchissement
 * @property {number} refresh_token_expiration - L'expiration du refresh token (timestamp)
 */

/**
 * @typedef {Object} UserInfo
 * @property {number} id - L'ID de l'utilisateur
 * @property {string} username - Le nom d'utilisateur
 * @property {string} email - L'email de l'utilisateur
 * @property {string[]} roles - Les rôles de l'utilisateur
 */

/**
 * Authentifie un utilisateur
 * @param {string} username - Nom d'utilisateur
 * @param {string} password - Mot de passe
 * @returns {Promise<LoginResponse>} La réponse d'authentification
 */
export async function login(username, password) {
    try {
        const response = await post("/login_check", { username, password });

        // Stocker les tokens via IPC (dans le processus principal)
        await ipcRenderer.invoke('set-auth-token', response.token);
        await ipcRenderer.invoke('set-refresh-token', response.refresh_token);
        await ipcRenderer.invoke('set-token-expiration', response.refresh_token_expiration);

        console.log('Utilisateur connecté avec succès');
        return response;
    } catch (error) {
        console.error('Erreur de connexion:', error);
        throw error;
    }
}

/**
 * Déconnecte l'utilisateur
 * @returns {Promise<void>}
 */
export async function logout() {
    try {
        // Optionnel: appeler l'endpoint logout côté backend
        // await del("/logout");

        // Supprimer tous les tokens stockés
        await clearAuthTokens();

        console.log('Utilisateur déconnecté');
    } catch (error) {
        console.error('Erreur lors de la déconnexion:', error);
        // Même en cas d'erreur, on supprime les tokens locaux
        await clearAuthTokens();
    }
}

/**
 * Rafraîchit le token d'authentification
 * @returns {Promise<LoginResponse>} Le nouveau token
 */
export async function refreshToken() {
    try {
        const refresh_token = await ipcRenderer.invoke('get-refresh-token');

        if (!refresh_token) {
            throw new Error('Aucun refresh token disponible');
        }

        const response = await post("/token/refresh", { refresh_token });

        // Mettre à jour les tokens
        await ipcRenderer.invoke('set-auth-token', response.token);
        if (response.refresh_token) {
            await ipcRenderer.invoke('set-refresh-token', response.refresh_token);
        }
        if (response.refresh_token_expiration) {
            await ipcRenderer.invoke('set-token-expiration', response.refresh_token_expiration);
        }

        return response;
    } catch (error) {
        console.error('Erreur lors du rafraîchissement du token:', error);
        // En cas d'erreur, déconnecter l'utilisateur
        await logout();
        throw error;
    }
}

/**
 * Vérifie si l'utilisateur est connecté
 * @returns {Promise<boolean>} True si connecté
 */
export async function isAuthenticated() {
    try {
        const token = await ipcRenderer.invoke('get-auth-token');

        if (!token) {
            return false;
        }

        // Vérifier si le token n'est pas expiré
        const isExpired = await isTokenExpired(token);

        if (isExpired) {
            // Essayer de rafraîchir le token
            try {
                await refreshToken();
                return true;
            } catch (error) {
                return false;
            }
        }

        return true;
    } catch (error) {
        console.error('Erreur lors de la vérification d\'authentification:', error);
        return false;
    }
}

/**
 * Récupère les informations de l'utilisateur actuel
 * @returns {Promise<UserInfo|null>} Les informations utilisateur
 */
export async function getCurrentUser() {
    try {
        const token = await ipcRenderer.invoke('get-auth-token');

        if (!token) {
            return null;
        }

        // Décoder le JWT pour récupérer les infos utilisateur
        const payload = decodeJWT(token);

        return {
            id: payload.sub || payload.user_id,
            username: payload.username,
            email: payload.email,
            roles: payload.roles || []
        };
    } catch (error) {
        console.error('Erreur lors de la récupération des infos utilisateur:', error);
        return null;
    }
}

/**
 * Vérifie si un token JWT est expiré
 * @param {string} token - Le token JWT
 * @returns {boolean} True si expiré
 */
function isTokenExpired(token) {
    try {
        const payload = decodeJWT(token);
        const currentTime = Math.floor(Date.now() / 1000);

        return payload.exp < currentTime;
    } catch (error) {
        console.error('Erreur lors de la vérification d\'expiration:', error);
        return true;
    }
}

/**
 * Décode un token JWT (sans vérification de signature)
 * @param {string} token - Le token JWT
 * @returns {object} Le payload décodé
 */
function decodeJWT(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split('')
                .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );

        return JSON.parse(jsonPayload);
    } catch (error) {
        console.error('Erreur lors du décodage du JWT:', error);
        throw new Error('Token JWT invalide');
    }
}

/**
 * Supprime tous les tokens d'authentification
 * @returns {Promise<void>}
 */
async function clearAuthTokens() {
    await ipcRenderer.invoke('clear-auth-token');
    await ipcRenderer.invoke('clear-refresh-token');
    await ipcRenderer.invoke('clear-token-expiration');
}

/**
 * Vérifie si l'utilisateur a un rôle spécifique
 * @param {string} role - Le rôle à vérifier
 * @returns {Promise<boolean>} True si l'utilisateur a ce rôle
 */
export async function hasRole(role) {
    try {
        const user = await getCurrentUser();
        return user?.roles?.includes(role) || false;
    } catch (error) {
        console.error('Erreur lors de la vérification du rôle:', error);
        return false;
    }
}

/**
 * Middleware pour vérifier l'authentification avant d'accéder à une page
 * @returns {Promise<boolean>} True si autorisé à continuer
 */
export async function requireAuth() {
    const authenticated = await isAuthenticated();

    if (!authenticated) {
        // Rediriger vers la page de login
        window.location.href = 'login.html';
        return false;
    }

    return true;
}