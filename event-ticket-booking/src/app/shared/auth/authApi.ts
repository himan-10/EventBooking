import { apiClient } from "@/shared/api/apiClient";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
};

type AuthResponse = {
  success: true;
  user: AuthUser;
};

export type Credentials = {
  email: string;
  password: string;
};

export type RegistrationDetails = Credentials & {
  name: string;
};

export async function register(details: RegistrationDetails): Promise<AuthUser> {
  const { data } = await apiClient.post<AuthResponse>(
    "/auth/register",
    details,
  );
  return data.user;
}

export async function login(credentials: Credentials): Promise<AuthUser> {
  const { data } = await apiClient.post<AuthResponse>(
    "/auth/login",
    credentials,
  );
  return data.user;
}

export async function getCurrentUser(): Promise<AuthUser> {
  const { data } = await apiClient.get<AuthResponse>("/auth/me");
  return data.user;
}

export async function logout(): Promise<void> {
  await apiClient.post("/auth/logout");
}
