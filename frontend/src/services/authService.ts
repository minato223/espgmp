import { post } from "./apiClient";

export type LoginResponse = {
  token: string;
  refresh_token: string;
  refresh_token_expiration: number;
};

export async function login(
  username: string,
  password: string
): Promise<LoginResponse> {
  const response = await post<LoginResponse>("/login_check", { username, password });
  localStorage.setItem("authToken", response.token);
  return response;
}

export function logout() {
  localStorage.removeItem("authToken");
  // Si tu as un endpoint logout côté backend, tu peux utiliser del ici:
  // await del("/logout");
}
