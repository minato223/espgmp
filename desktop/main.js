import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import Store from 'electron-store';

// Configuration du store avec migrations
const store = new Store({
    beforeEachMigration: (store, context) => {
        console.log(`[employee-store] migrate from ${context.fromVersion} → ${context.toVersion}`);
    },
    migrations: {
        '1.0.0': store => {
            // Initialiser avec des données de test si c'est la première migration
            if (!store.has('employees')) {
                const mockEmployees = [
                    {
                        id: 1,
                        name: "Jean",
                        lastname: "Dupont",
                        job: "Développeur Frontend",
                        email: "jean.dupont@example.com",
                        hiringDate: "2023-01-15T00:00:00.000Z"
                    },
                    {
                        id: 2,
                        name: "Marie",
                        lastname: "Martin",
                        job: "Designer UX/UI",
                        email: "marie.martin@example.com",
                        hiringDate: "2023-03-20T00:00:00.000Z"
                    },
                    {
                        id: 3,
                        name: "Pierre",
                        lastname: "Bernard",
                        job: "Chef de projet",
                        email: "pierre.bernard@example.com",
                        hiringDate: "2022-11-08T00:00:00.000Z"
                    }
                ];
                store.set('employees', mockEmployees);
                console.log('Données de test initialisées');
            }
        }
    }
});

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        },
        show: false
    });

    mainWindow.loadFile('src/login.html');

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });

    // Optionnel: ouvrir DevTools en mode dev
    if (process.argv.includes('--dev')) {
        mainWindow.webContents.openDevTools();
    }
}

app.whenReady().then(() => {
    // Initialiser les données de test si le store est vide
    if (!store.has('employees')) {
        const mockEmployees = [
            {
                id: 1,
                name: "Jean",
                lastname: "Dupont",
                job: "Développeur Frontend",
                email: "jean.dupont@example.com",
                hiringDate: "2023-01-15T00:00:00.000Z"
            },
            {
                id: 2,
                name: "Marie",
                lastname: "Martin",
                job: "Designer UX/UI",
                email: "marie.martin@example.com",
                hiringDate: "2023-03-20T00:00:00.000Z"
            },
            {
                id: 3,
                name: "Pierre",
                lastname: "Bernard",
                job: "Chef de projet",
                email: "pierre.bernard@example.com",
                hiringDate: "2022-11-08T00:00:00.000Z"
            }
        ];
        store.set('employees', mockEmployees);
        console.log('Données de test initialisées');
    }

    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// IPC Handlers pour la gestion de l'authentification
ipcMain.handle('set-auth-token', async (event, token) => {
    store.set('authToken', token);
    return true;
});

ipcMain.handle('get-auth-token', async () => {
    return store.get('authToken', null);
});

ipcMain.handle('clear-auth-token', async () => {
    store.delete('authToken');
    return true;
});

ipcMain.handle('set-refresh-token', async (event, token) => {
    store.set('refreshToken', token);
    return true;
});

ipcMain.handle('get-refresh-token', async () => {
    return store.get('refreshToken', null);
});

ipcMain.handle('clear-refresh-token', async () => {
    store.delete('refreshToken');
    return true;
});

ipcMain.handle('set-token-expiration', async (event, expiration) => {
    store.set('tokenExpiration', expiration);
    return true;
});

ipcMain.handle('get-token-expiration', async () => {
    return store.get('tokenExpiration', null);
});

ipcMain.handle('clear-token-expiration', async () => {
    store.delete('tokenExpiration');
    return true;
});

// IPC Handlers pour la gestion des données
ipcMain.handle('login', async (event, credentials) => {
    // Simulation d'une authentification simple
    if (credentials.username === 'admin' && credentials.password === 'password') {
        return { success: true };
    }
    return { success: false, message: 'Identifiants incorrects' };
});

ipcMain.handle('get-employees', async () => {
    const employees = store.get('employees', []);
    return {
        "@context": "/api/contexts/Employee",
        "@id": "/api/employees",
        "@type": "hydra:Collection",
        totalItems: employees.length,
        member: employees
    };
});

ipcMain.handle('get-employee', async (event, id) => {
    const employees = store.get('employees', []);
    return employees.find(emp => emp.id === parseInt(id));
});

ipcMain.handle('create-employee', async (event, employee) => {
    const employees = store.get('employees', []);
    const newEmployee = {
        ...employee,
        id: employees.length > 0 ? Math.max(...employees.map(e => e.id)) + 1 : 1,
        hiringDate: employee.hiringDate || new Date().toISOString()
    };
    employees.push(newEmployee);
    store.set('employees', employees);
    return newEmployee;
});

ipcMain.handle('update-employee', async (event, id, employee) => {
    const employees = store.get('employees', []);
    const index = employees.findIndex(emp => emp.id === parseInt(id));
    if (index !== -1) {
        employees[index] = { ...employees[index], ...employee };
        store.set('employees', employees);
        return employees[index];
    }
    return null;
});

ipcMain.handle('delete-employee', async (event, id) => {
    const employees = store.get('employees', []);
    const filteredEmployees = employees.filter(emp => emp.id !== parseInt(id));
    store.set('employees', filteredEmployees);
    return true;
});