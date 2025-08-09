import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { login } from "../services/authService";

const schema = z.object({
    username: z.string().min(1, "Le username est requis"),
    password: z.string().min(6, "Le mot de passe doit faire au moins 6 caractères"),
});

type FormData = z.infer<typeof schema>;

const LoginPage: React.FC = () => {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<FormData>({
        resolver: zodResolver(schema),
    });

    const onSubmit = async (data: FormData) => {
        try {
            await login(data.username, data.password);
            // Redirection après connexion (exemple avec react-router-dom)
            window.location.href = "/employees";
        } catch (error) {
            // Gérer erreur (ex: afficher message)
            console.error("Erreur login:", error);
            alert("Identifiants invalides");
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen w-full bg-gray-50">
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="bg-white p-6 rounded shadow-md w-full max-w-sm"
                noValidate
            >
                <h2 className="text-2xl font-bold mb-6 text-center">Connexion</h2>

                <label className="block mb-2 font-medium" htmlFor="username">
                    Username
                </label>
                <input
                    id="username"
                    type="text"
                    placeholder="user@example.com"
                    {...register("username")}
                    className={`w-full p-2 border rounded mb-2 focus:outline-none focus:ring-2 ${errors.username
                        ? "border-red-500 focus:ring-red-500"
                        : "border-gray-300 focus:ring-blue-500"
                        }`}
                    aria-invalid={errors.username ? "true" : "false"}
                />
                {errors.username && (
                    <p className="text-red-600 text-sm mb-4">{errors.username.message}</p>
                )}

                <label className="block mb-2 font-medium" htmlFor="password">
                    Password
                </label>
                <input
                    id="password"
                    type="password"
                    placeholder="********"
                    {...register("password")}
                    className={`w-full p-2 border rounded mb-4 focus:outline-none focus:ring-2 ${errors.password
                        ? "border-red-500 focus:ring-red-500"
                        : "border-gray-300 focus:ring-blue-500"
                        }`}
                    aria-invalid={errors.password ? "true" : "false"}
                />
                {errors.password && (
                    <p className="text-red-600 text-sm mb-4">{errors.password.message}</p>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-blue-600 text-white font-semibold py-2 rounded hover:bg-blue-700 transition disabled:opacity-50"
                >
                    Se connecter
                </button>
            </form>
        </div>
    );
};

export default LoginPage;
