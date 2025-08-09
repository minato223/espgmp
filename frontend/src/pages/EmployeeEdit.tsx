import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { fetchEmployee, createEmployee, updateEmployee } from "../services/employeeService";

// Schéma de validation zod
const employeeSchema = z.object({
    name: z.string().min(1, "Le nom est requis"),
    lastname: z.string().min(1, "Le prénom est requis"),
    job: z.string().min(1, "Le métier est requis"),
    email: z.string().email("Email invalide"),
    hiringDate: z.string().min(1, "La date d'embauche est requise"),
});

type EmployeeFormData = z.infer<typeof employeeSchema>;

export default function EmployeeEdit() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [apiErrors, setApiErrors] = useState<Record<string, string>>({});

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<EmployeeFormData>({
        resolver: zodResolver(employeeSchema),
    });

    // Chargement de l'employé si modification
    useEffect(() => {
        if (!id) {
            reset(); // reset formulaire vide pour ajout
            return;
        }

        async function loadEmployee() {
            setLoading(true);
            try {
                const employee = await fetchEmployee(Number(id));
                reset({
                    name: employee.name,
                    lastname: employee.lastname,
                    job: employee.job,
                    email: employee.email,
                    hiringDate: employee.hiringDate.slice(0, 10),
                });
            } catch {
                setError("Erreur lors du chargement de l'employé");
            } finally {
                setLoading(false);
            }
        }
        loadEmployee();
    }, [id, reset]);

    async function onSubmit(data: EmployeeFormData) {
        setError(null);
        setApiErrors({});
        setLoading(true);
        try {
            if (id) {
                await updateEmployee(Number(id), data);
            } else {
                await createEmployee(data);
            }
            navigate("/employees");
        } catch (err: any) {
            setLoading(false);

            if (err.response?.data?.violations) {
                // Structure d'erreur API attendue
                const violations = err.response.data.violations as Array<{ propertyPath: string; message: string }>;
                const fieldErrors: Record<string, string> = {};
                violations.forEach(v => {
                    fieldErrors[v.propertyPath] = v.message;
                });
                setApiErrors(fieldErrors);
            } else {
                setError("Erreur lors de la sauvegarde");
            }
        }
    }

    return (
        <div className="max-w-xl mx-auto p-4">
            <h1 className="text-2xl font-bold mb-4">{id ? "Modifier" : "Ajouter"} un employé</h1>

            {error && <p className="text-red-600 mb-4">{error}</p>}
            {loading && <p>Chargement...</p>}

            {!loading && (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                    <div>
                        <label className="block mb-1 font-medium" htmlFor="name">Nom</label>
                        <input
                            id="name"
                            placeholder="Nom"
                            {...register("name")}
                            className={`w-full border rounded px-2 py-1 ${errors.name ? "border-red-600" : "border-gray-300"
                                }`}
                        />
                        {errors.name && (
                            <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>
                        )}
                        {!errors.name && apiErrors.name && (
                            <p className="text-red-600 text-sm mt-1">{apiErrors.name}</p>
                        )}
                    </div>

                    <div>
                        <label className="block mb-1 font-medium" htmlFor="lastname">Prénom</label>
                        <input
                            id="lastname"
                            placeholder="Prénom"
                            {...register("lastname")}
                            className={`w-full border rounded px-2 py-1 ${errors.lastname ? "border-red-600" : "border-gray-300"
                                }`}
                        />
                        {errors.lastname && (
                            <p className="text-red-600 text-sm mt-1">{errors.lastname.message}</p>
                        )}
                        {!errors.lastname && apiErrors.lastname && (
                            <p className="text-red-600 text-sm mt-1">{apiErrors.lastname}</p>
                        )}
                    </div>

                    <div>
                        <label className="block mb-1 font-medium" htmlFor="job">Job</label>
                        <input
                            id="job"
                            placeholder="Job"
                            {...register("job")}
                            className={`w-full border rounded px-2 py-1 ${errors.job ? "border-red-600" : "border-gray-300"
                                }`}
                        />
                        {errors.job && (
                            <p className="text-red-600 text-sm mt-1">{errors.job.message}</p>
                        )}
                        {!errors.job && apiErrors.job && (
                            <p className="text-red-600 text-sm mt-1">{apiErrors.job}</p>
                        )}
                    </div>

                    <div>
                        <label className="block mb-1 font-medium" htmlFor="email">Email</label>
                        <input
                            id="email"
                            type="email"
                            placeholder="Email"
                            {...register("email")}
                            className={`w-full border rounded px-2 py-1 ${errors.email ? "border-red-600" : "border-gray-300"
                                }`}
                        />
                        {errors.email && (
                            <p className="text-red-600 text-sm mt-1">{errors.email.message}</p>
                        )}
                        {!errors.email && apiErrors.email && (
                            <p className="text-red-600 text-sm mt-1">{apiErrors.email}</p>
                        )}
                    </div>

                    <div>
                        <label className="block mb-1 font-medium" htmlFor="hiringDate">Date embauche</label>
                        <input
                            id="hiringDate"
                            type="date"
                            placeholder="Date embauche"
                            {...register("hiringDate")}
                            className={`w-full border rounded px-2 py-1 ${errors.hiringDate ? "border-red-600" : "border-gray-300"
                                }`}
                        />
                        {errors.hiringDate && (
                            <p className="text-red-600 text-sm mt-1">{errors.hiringDate.message}</p>
                        )}
                        {!errors.hiringDate && apiErrors.hiringDate && (
                            <p className="text-red-600 text-sm mt-1">{apiErrors.hiringDate}</p>
                        )}
                    </div>

                    <div className="flex space-x-2">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                        >
                            {id ? "Mettre à jour" : "Ajouter"}
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate("/employees")}
                            className="bg-gray-300 text-black px-4 py-2 rounded hover:bg-gray-400 transition"
                        >
                            Annuler
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}
