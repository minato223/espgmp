const { ipcRenderer } = require('electron');

let isEditMode = false;
let currentEmployeeId = null;

document.addEventListener('DOMContentLoaded', async () => {
    // Vérifier si on est en mode édition
    const urlParams = new URLSearchParams(window.location.search);
    currentEmployeeId = urlParams.get('id');
    isEditMode = !!currentEmployeeId;

    // Mettre à jour le titre
    const formTitle = document.getElementById('formTitle');
    formTitle.textContent = isEditMode ? 'Modifier un employé' : 'Ajouter un employé';

    // Event listeners
    document.getElementById('backBtn').addEventListener('click', () => {
        window.location.href = 'employees.html';
    });

    document.getElementById('cancelBtn').addEventListener('click', () => {
        window.location.href = 'employees.html';
    });

    document.getElementById('employeeForm').addEventListener('submit', handleFormSubmit);

    // Charger les données si en mode édition
    if (isEditMode) {
        await loadEmployeeData();
    } else {
        // Définir la date d'embauche à aujourd'hui par défaut
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('hiringDate').value = today;
    }
});

async function loadEmployeeData() {
    try {
        const employee = await ipcRenderer.invoke('get-employee', currentEmployeeId);

        if (!employee) {
            showError('Employé non trouvé');
            window.location.href = 'employees.html';
            return;
        }

        // Remplir le formulaire
        document.getElementById('name').value = employee.name || '';
        document.getElementById('lastname').value = employee.lastname || '';
        document.getElementById('email').value = employee.email || '';
        document.getElementById('job').value = employee.job || '';

        // Formater la date pour l'input date
        if (employee.hiringDate) {
            const date = new Date(employee.hiringDate);
            const formattedDate = date.toISOString().split('T')[0];
            document.getElementById('hiringDate').value = formattedDate;
        }
    } catch (error) {
        console.error('Erreur lors du chargement de l\'employé:', error);
        showError('Erreur lors du chargement des données');
    }
}

async function handleFormSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const formData = new FormData(form);

    // Validation
    if (!validateForm(formData)) {
        return;
    }

    const employeeData = {
        name: formData.get('name').trim(),
        lastname: formData.get('lastname').trim(),
        email: formData.get('email').trim(),
        job: formData.get('job').trim(),
        hiringDate: formData.get('hiringDate') || new Date().toISOString()
    };

    try {
        // Désactiver le formulaire pendant la soumission
        setFormLoading(true);

        let result;
        if (isEditMode) {
            result = await ipcRenderer.invoke('update-employee', currentEmployeeId, employeeData);
        } else {
            result = await ipcRenderer.invoke('create-employee', employeeData);
        }

        if (result) {
            // Rediriger vers la liste des employés
            window.location.href = 'employees.html';
        } else {
            throw new Error('Erreur lors de la sauvegarde');
        }
    } catch (error) {
        console.error('Erreur lors de la sauvegarde:', error);
        showError('Erreur lors de la sauvegarde de l\'employé');
        setFormLoading(false);
    }
}

function validateForm(formData) {
    const errors = [];

    // Validation des champs requis
    const name = formData.get('name')?.trim();
    const lastname = formData.get('lastname')?.trim();
    const email = formData.get('email')?.trim();
    const job = formData.get('job')?.trim();

    if (!name) {
        errors.push('Le prénom est requis');
        markFieldAsError('name');
    } else {
        clearFieldError('name');
    }

    if (!lastname) {
        errors.push('Le nom est requis');
        markFieldAsError('lastname');
    } else {
        clearFieldError('lastname');
    }

    if (!email) {
        errors.push('L\'email est requis');
        markFieldAsError('email');
    } else if (!isValidEmail(email)) {
        errors.push('L\'email n\'est pas valide');
        markFieldAsError('email');
    } else {
        clearFieldError('email');
    }

    if (!job) {
        errors.push('Le poste est requis');
        markFieldAsError('job');
    } else {
        clearFieldError('job');
    }

    if (errors.length > 0) {
        showError(errors.join('\n'));
        return false;
    }

    return true;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function markFieldAsError(fieldId) {
    const field = document.getElementById(fieldId);
    field.classList.add('error');

    // Retirer la classe d'erreur après l'animation
    setTimeout(() => {
        field.classList.remove('error');
    }, 500);
}

function clearFieldError(fieldId) {
    const field = document.getElementById(fieldId);
    field.classList.remove('error');
}

function setFormLoading(loading) {
    const form = document.getElementById('employeeForm');
    const saveBtn = document.getElementById('saveBtn');

    if (loading) {
        form.classList.add('form-loading');
        saveBtn.disabled = true;
        saveBtn.textContent = isEditMode ? 'Modification...' : 'Enregistrement...';
    } else {
        form.classList.remove('form-loading');
        saveBtn.disabled = false;
        saveBtn.textContent = 'Enregistrer';
    }
}

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';

    // Scroll vers le message d'erreur
    errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Masquer après 5 secondes
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}