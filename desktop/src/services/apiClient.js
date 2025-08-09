const axios = require('axios');

// Configuration de base de l'API
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8000/api';

// Instance Axios avec configuration par défaut
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
        "Accept": "application/ld+json"
    },
});

// Intercepteur pour ajouter automatiquement le token d'authentification
apiClient.interceptors.request.use(
    (config) => {
        // Dans Electron, on peut utiliser electron-store au lieu de localStorage
        const { ipcRenderer } = require('electron');

        // Récupérer le token depuis le store principal
        return ipcRenderer.invoke('get-auth-token').then(token => {
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        });
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Intercepteur pour gérer les réponses et erreurs
apiClient.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        const { ipcRenderer } = require('electron');

        // Si erreur 401 (non autorisé), supprimer le token et rediriger vers login
        if (error.response?.status === 401) {
            await ipcRenderer.invoke('clear-auth-token');
            // Rediriger vers la page de login (optionnel)
            window.location.href = 'login.html';
        }

        return Promise.reject(error);
    }
);

/**
 * Effectue une requête GET
 * @param {string} url - L'URL de la requête
 * @param {object} params - Les paramètres de la requête
 * @returns {Promise<any>} La réponse de l'API
 */
export async function get(url, params = {}) {
    try {
        const response = await apiClient.get(url, { params });
        return response.data;
    } catch (error) {
        console.error('GET Error:', error);
        throw handleApiError(error);
    }
}

/**
 * Effectue une requête POST
 * @param {string} url - L'URL de la requête
 * @param {object} data - Les données à envoyer
 * @returns {Promise<any>} La réponse de l'API
 */
export async function post(url, data = {}) {
    try {
        const response = await apiClient.post(url, data);
        return response.data;
    } catch (error) {
        console.error('POST Error:', error);
        throw handleApiError(error);
    }
}

/**
 * Effectue une requête PATCH
 * @param {string} url - L'URL de la requête
 * @param {object} data - Les données à mettre à jour
 * @returns {Promise<any>} La réponse de l'API
 */
export async function patch(url, data = {}) {
    try {
        const response = await apiClient.patch(url, data, { headers: { 'Content-Type': "application/merge-patch+json" } });
        return response.data;
    } catch (error) {
        console.error('PATCH Error:', error);
        throw handleApiError(error);
    }
}

/**
 * Effectue une requête PUT
 * @param {string} url - L'URL de la requête
 * @param {object} data - Les données à mettre à jour
 * @returns {Promise<any>} La réponse de l'API
 */
export async function put(url, data = {}) {
    try {
        const response = await apiClient.put(url, data);
        return response.data;
    } catch (error) {
        console.error('PUT Error:', error);
        throw handleApiError(error);
    }
}

/**
 * Effectue une requête DELETE
 * @param {string} url - L'URL de la requête
 * @returns {Promise<any>} La réponse de l'API
 */
export async function del(url) {
    try {
        const response = await apiClient.delete(url);
        return response.data;
    } catch (error) {
        console.error('DELETE Error:', error);
        throw handleApiError(error);
    }
}

/**
 * Gestion centralisée des erreurs API
 * @param {object} error - L'erreur retournée par Axios
 * @returns {object} Erreur formatée
 */
function handleApiError(error) {
    if (error.response) {
        // Erreur avec réponse du serveur
        const { status, data } = error.response;

        switch (status) {
            case 400:
                return {
                    type: 'VALIDATION_ERROR',
                    message: data.message || 'Données invalides',
                    details: data.violations || data.errors || [],
                    status
                };
            case 401:
                return {
                    type: 'AUTHENTICATION_ERROR',
                    message: 'Non autorisé - Veuillez vous connecter',
                    status
                };
            case 403:
                return {
                    type: 'AUTHORIZATION_ERROR',
                    message: 'Accès interdit',
                    status
                };
            case 404:
                return {
                    type: 'NOT_FOUND_ERROR',
                    message: 'Ressource non trouvée',
                    status
                };
            case 422:
                return {
                    type: 'UNPROCESSABLE_ENTITY',
                    message: data.message || 'Erreur de validation',
                    details: data.violations || data.errors || [],
                    status
                };
            case 500:
                return {
                    type: 'SERVER_ERROR',
                    message: 'Erreur interne du serveur',
                    status
                };
            default:
                return {
                    type: 'API_ERROR',
                    message: data.message || 'Erreur API',
                    status
                };
        }
    } else if (error.request) {
        // Erreur réseau (pas de réponse)
        return {
            type: 'NETWORK_ERROR',
            message: 'Erreur réseau - Vérifiez votre connexion',
            status: 0
        };
    } else {
        // Erreur de configuration
        return {
            type: 'REQUEST_ERROR',
            message: error.message || 'Erreur de requête',
            status: 0
        };
    }
}

/**
 * Configure l'URL de base de l'API
 * @param {string} baseURL - La nouvelle URL de base
 */
export function setBaseURL(baseURL) {
    apiClient.defaults.baseURL = baseURL;
}

/**
 * Ajoute un intercepteur personnalisé
 * @param {function} requestInterceptor - Intercepteur de requête
 * @param {function} responseInterceptor - Intercepteur de réponse
 */
export function addInterceptor(requestInterceptor, responseInterceptor) {
    if (requestInterceptor) {
        apiClient.interceptors.request.use(requestInterceptor);
    }
    if (responseInterceptor) {
        apiClient.interceptors.response.use(responseInterceptor);
    }
}

// Export par défaut de l'instance axios configurée
export default apiClient;