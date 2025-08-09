import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    fetchEmployees,
    deleteEmployee as apiDeleteEmployee,
} from "../services/employeeService";
import type { EmployeeModel, EmployeeModelCollection } from "../models/employee_model";

export default function Employee() {
    const [employees, setEmployees] = useState<EmployeeModel[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        async function load() {
            try {
                const data: EmployeeModelCollection = await fetchEmployees();
                setEmployees(data.member);
            } catch {
                setError("Erreur lors du chargement des employés");
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    async function handleDelete(id: number) {
        if (!window.confirm("Confirmer la suppression ?")) return;
        try {
            await apiDeleteEmployee(id);
            setEmployees((emps) => emps.filter((e) => e.id !== id));
        } catch {
            alert("Erreur lors de la suppression");
        }
    }

    if (loading) return <p>Chargement...</p>;
    if (error) return <p className="text-red-600">{error}</p>;

    return (
        <div className="max-w-4xl mx-auto p-4">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">Gestion Employés</h1>
                <button
                    onClick={() => navigate("/employees/new")}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
                >
                    Ajouter un employé
                </button>
            </div>

            <table className="w-full border border-gray-300">
                <thead>
                    <tr className="bg-gray-100">
                        <th className="border border-gray-300 px-2 py-1 text-left">Nom</th>
                        <th className="border border-gray-300 px-2 py-1 text-left">Prénom</th>
                        <th className="border border-gray-300 px-2 py-1 text-left">Job</th>
                        <th className="border border-gray-300 px-2 py-1 text-left">Email</th>
                        <th className="border border-gray-300 px-2 py-1 text-left">Date embauche</th>
                        <th className="border border-gray-300 px-2 py-1 text-center">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {employees.map((emp) => (
                        <tr key={emp.id}>
                            <td className="border border-gray-300 px-2 py-1">{emp.name}</td>
                            <td className="border border-gray-300 px-2 py-1">{emp.lastname}</td>
                            <td className="border border-gray-300 px-2 py-1">{emp.job}</td>
                            <td className="border border-gray-300 px-2 py-1">{emp.email}</td>
                            <td className="border border-gray-300 px-2 py-1">{emp.hiringDate.slice(0, 10)}</td>
                            <td className="border border-gray-300 px-2 py-1 text-center space-x-1">
                                <button
                                    className="bg-blue-500 text-white px-2 py-1 rounded text-sm"
                                    onClick={() => navigate(`/employees/edit/${emp.id}`)}
                                >
                                    Modifier
                                </button>
                                <button
                                    className="bg-red-600 text-white px-2 py-1 rounded text-sm"
                                    onClick={() => handleDelete(emp.id)}
                                >
                                    Supprimer
                                </button>
                            </td>
                        </tr>
                    ))}
                    {employees.length === 0 && (
                        <tr>
                            <td colSpan={6} className="text-center p-4 text-gray-500">
                                Aucun employé trouvé.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
