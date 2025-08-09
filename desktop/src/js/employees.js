const { ipcRenderer } = require('electron');

let employees = [];
let filteredEmployees = [];

document.addEventListener('DOMContentLoaded', async () => {
    // Event listeners
    document.getElementById('addEmployeeBtn').addEventListener('click', () => {
        window.location.href = 'employee-form.html';
    });

    document.getElementById('logoutBtn').addEventListener('click', () => {
        window.location.href = 'login.html';
    });

    document.getElementById('searchInput').addEventListener('input', handleSearch);

    // Modal de suppression
    document.getElementById('confirmDelete').addEventListener('click', confirmDelete);
    document.getElementById('cancelDelete').addEventListener('click', closeDeleteModal);

    // Charger les employés
    await loadEmployees();
});

async function loadEmployees() {
    try {
        showLoading();
        const result = await ipcRenderer.invoke('get-employees');
        employees = result.member || [];
        filteredEmployees = [...employees];
        displayEmployees();
    } catch (error) {
        console.error('Erreur lors du chargement des employés:', error);
        showError('Erreur lors du chargement des employés');
    }
}

function displayEmployees() {
    const grid = document.getElementById('employeesGrid');
    const noEmployees = document.getElementById('noEmployees');

    if (filteredEmployees.length === 0) {
        grid.innerHTML = '';
        noEmployees.style.display = 'block';
        return;
    }

    noEmployees.style.display = 'none';

    grid.innerHTML = filteredEmployees.map(employee => `
        <div class="employee-card">
            <div class="employee-header">
                <div class="employee-avatar">
                    ${getInitials(employee.name, employee.lastname)}
                </div>
                <div class="employee-name">
                    <h3>${employee.name} ${employee.lastname}</h3>
                    <div class="job-title">${employee.job}</div>
                </div>
            </div>
            <div class="employee-info">
                <p><strong>Email:</strong> ${employee.email}</p>
                <p><strong>Date d'embauche:</strong> ${formatDate(employee.hiringDate)}</p>
            </div>
            <div class="employee-actions">
                <button class="btn btn-secondary" onclick="editEmployee(${employee.id})">
                    Modifier
                </button>
                <button class="btn btn-danger" onclick="deleteEmployee(${employee.id})">
                    Supprimer
                </button>
            </div>
        </div>
    `).join('');
}

function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();

    if (!searchTerm) {
        filteredEmployees = [...employees];
    } else {
        filteredEmployees = employees.filter(employee =>
            employee.name.toLowerCase().includes(searchTerm) ||
            employee.lastname.toLowerCase().includes(searchTerm) ||
            employee.job.toLowerCase().includes(searchTerm) ||
            employee.email.toLowerCase().includes(searchTerm)
        );
    }

    displayEmployees();
}

function getInitials(name, lastname) {
    return (name.charAt(0) + lastname.charAt(0)).toUpperCase();
}

function formatDate(dateString) {
    if (!dateString) return 'Non définie';

    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR');
    } catch (error) {
        return 'Date invalide';
    }
}

function editEmployee(id) {
    window.location.href = `employee-form.html?id=${id}`;
}

let employeeToDelete = null;

function deleteEmployee(id) {
    employeeToDelete = id;
    document.getElementById('deleteModal').style.display = 'flex';
}

function closeDeleteModal() {
    employeeToDelete = null;
    document.getElementById('deleteModal').style.display = 'none';
}

async function confirmDelete() {
    if (!employeeToDelete) return;

    try {
        await ipcRenderer.invoke('delete-employee', employeeToDelete);
        closeDeleteModal();
        await loadEmployees();
        showSuccess('Employé supprimé avec succès');
    } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        showError('Erreur lors de la suppression de l\'employé');
    }
}

function showLoading() {
    const grid = document.getElementById('employeesGrid');
    grid.innerHTML = '<div class="loading"></div>';
}

function showError(message) {
    // Vous pouvez implémenter un système de notification plus sophistiqué ici
    alert('Erreur: ' + message);
}

function showSuccess(message) {
    // Vous pouvez implémenter un système de notification plus sophistiqué ici
    alert('Succès: ' + message);
}

// Rendre les fonctions globales pour les onclick
window.editEmployee = editEmployee;
window.deleteEmployee = deleteEmployee;