const { get, post, patch, del } = require("./apiClient");

/**
 * @typedef {Object} Employee
 * @property {number} id
 * @property {string} name
 * @property {string} lastname
 * @property {string} job
 * @property {string} email
 * @property {string} hiringDate - ISO string
 */

/**
 * @typedef {Object} EmployeeCollection
 * @property {string} "@context"
 * @property {string} "@id"
 * @property {string} "@type"
 * @property {number} totalItems
 * @property {Employee[]} member
 */

/**
 * Récupère la liste des employés
 * @param {Object} params - Paramètres de requête (page, limit, search, etc.)
 * @returns {Promise<EmployeeCollection>} La collection d'employés
 */
export async function getEmployees(params = {}) {
    try {
        const response = await get('/employees', params);
        return response;
    } catch (error) {
        console.error('Erreur lors de la récupération des employés:', error);
        throw error;
    }
}

/**
 * Récupère un employé par son ID
 * @param {number} id - L'ID de l'employé
 * @returns {Promise<Employee>} L'employé
 */
export async function getEmployee(id) {
    try {
        const response = await get(`/employees/${id}`);
        return response;
    } catch (error) {
        console.error(`Erreur lors de la récupération de l'employé ${id}:`, error);
        throw error;
    }
}

/**
 * Crée un nouvel employé
 * @param {Omit<Employee, 'id'>} employeeData - Les données de l'employé
 * @returns {Promise<Employee>} L'employé créé
 */
export async function createEmployee(employeeData) {
    try {
        // Validation des données avant envoi
        validateEmployeeData(employeeData);

        const response = await post('/employees', employeeData);
        return response;
    } catch (error) {
        console.error('Erreur lors de la création de l\'employé:', error);
        throw error;
    }
}

/**
 * Met à jour un employé existant
 * @param {number} id - L'ID de l'employé
 * @param {Partial<Employee>} employeeData - Les données à mettre à jour
 * @returns {Promise<Employee>} L'employé mis à jour
 */
export async function updateEmployee(id, employeeData) {
    try {
        // Validation des données avant envoi
        validateEmployeeData(employeeData, false);

        const response = await patch(`/employees/${id}`, employeeData);
        return response;
    } catch (error) {
        console.error(`Erreur lors de la mise à jour de l'employé ${id}:`, error);
        throw error;
    }
}

/**
 * Supprime un employé
 * @param {number} id - L'ID de l'employé à supprimer
 * @returns {Promise<void>}
 */
export async function deleteEmployee(id) {
    try {
        await del(`/employees/${id}`);
        console.log(`Employé ${id} supprimé avec succès`);
    } catch (error) {
        console.error(`Erreur lors de la suppression de l'employé ${id}:`, error);
        throw error;
    }
}

/**
 * Recherche des employés
 * @param {string} query - Le terme de recherche
 * @param {Object} filters - Filtres additionnels (job, department, etc.)
 * @returns {Promise<EmployeeCollection>} Les résultats de recherche
 */
export async function searchEmployees(query, filters = {}) {
    try {
        const params = {
            search: query,
            ...filters
        };

        const response = await get('/employees', params);
        return response;
    } catch (error) {
        console.error('Erreur lors de la recherche d\'employés:', error);
        throw error;
    }
}

/**
 * Récupère les statistiques des employés
 * @returns {Promise<Object>} Les statistiques
 */
export async function getEmployeeStats() {
    try {
        const response = await get('/employees/stats');
        return response;
    } catch (error) {
        console.error('Erreur lors de la récupération des statistiques:', error);
        throw error;
    }
}

/**
 * Exporte les employés dans un format spécifique
 * @param {string} format - Le format d'export (csv, xlsx, pdf)
 * @param {Object} filters - Filtres à appliquer
 * @returns {Promise<Blob>} Le fichier exporté
 */
export async function exportEmployees(format = 'csv', filters = {}) {
    try {
        const params = {
            format,
            ...filters
        };

        const response = await get('/employees/export', params);
        return response;
    } catch (error) {
        console.error('Erreur lors de l\'export des employés:', error);
        throw error;
    }
}

/**
 * Valide les données d'un employé
 * @param {Object} employeeData - Les données à valider
 * @param {boolean} isCreation - True si c'est une création (tous les champs requis)
 * @throws {Error} Si les données sont invalides
 */
function validateEmployeeData(employeeData, isCreation = true) {
    const errors = [];

    if (isCreation) {
        // Validation pour création (tous les champs requis)
        if (!employeeData.name?.trim()) {
            errors.push('Le prénom est requis');
        }

        if (!employeeData.lastname?.trim()) {
            errors.push('Le nom est requis');
        }

        if (!employeeData.email?.trim()) {
            errors.push('L\'email est requis');
        }

        if (!employeeData.job?.trim()) {
            errors.push('Le poste est requis');
        }
    }

    // Validation de l'email si présent
    if (employeeData.email && !isValidEmail(employeeData.email)) {
        errors.push('L\'email n\'est pas valide');
    }

    // Validation de la date d'embauche si présente
    if (employeeData.hiringDate) {
        const date = new Date(employeeData.hiringDate);
        if (isNaN(date.getTime())) {
            errors.push('La date d\'embauche n\'est pas valide');
        }
    }

    if (errors.length > 0) {
        throw new Error(`Données invalides: ${errors.join(', ')}`);
    }
}

/**
 * Vérifie si une adresse email est valide
 * @param {string} email - L'email à vérifier
 * @returns {boolean} True si valide
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Formate les données d'un employé pour l'affichage
 * @param {Employee} employee - L'employé à formater
 * @returns {Object} L'employé formaté
 */
export function formatEmployee(employee) {
    return {
        ...employee,
        fullName: `${employee.name} ${employee.lastname}`,
        hiringDateFormatted: employee.hiringDate ?
            new Date(employee.hiringDate).toLocaleDateString('fr-FR') :
            'Non définie'
    };
}

/**
 * Filtre les employés selon des critères
 * @param {Employee[]} employees - La liste des employés
 * @param {string} searchTerm - Le terme de recherche
 * @returns {Employee[]} Les employés filtrés
 */
export function filterEmployees(employees, searchTerm) {
    if (!searchTerm) return employees;

    const term = searchTerm.toLowerCase();

    return employees.filter(employee =>
        employee.name.toLowerCase().includes(term) ||
        employee.lastname.toLowerCase().includes(term) ||
        employee.job.toLowerCase().includes(term) ||
        employee.email.toLowerCase().includes(term)
    );
}