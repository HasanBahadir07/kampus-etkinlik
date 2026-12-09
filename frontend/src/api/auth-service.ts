import type { User } from "../types/user";
import client from "./client";

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

// POST /auth/register
export async function register(data: RegisterData): Promise<User> {
  const res = await client.post<User>("/auth/register", data);
  return res.data;
}

// POST /auth/login
export async function login(email: string, password: string): Promise<LoginResponse> {
  const res = await client.post<LoginResponse>("/auth/login", { email, password });
  return res.data;
}

// GET /auth/me  (token interceptor'dan)
export async function getCurrentUser(): Promise<User> {
  const res = await client.get<User>("/auth/me");
  return res.data;
}
