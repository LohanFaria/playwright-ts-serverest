import { APIRequestContext, APIResponse } from '@playwright/test';

export interface UserPayload {
  nome: string;
  email: string;
  password: string;
  administrador: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  authorization: string;
}

export interface UserListResponse {
  quantidade: number;
  usuarios: UserRecord[];
}

export interface UserRecord {
  nome: string;
  email: string;
  password: string;
  administrador: string;
  _id: string;
}

export class ApiHelpers {
  private readonly request: APIRequestContext;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  async getUsers(): Promise<APIResponse> {
    return this.request.get('/usuarios');
  }

  async createUser(payload: UserPayload): Promise<APIResponse> {
    return this.request.post('/usuarios', { data: payload });
  }

  async deleteUser(id: string, token: string): Promise<APIResponse> {
    return this.request.delete(`/usuarios/${id}`, {
      headers: { Authorization: token },
    });
  }

  async login(payload: LoginPayload): Promise<APIResponse> {
    return this.request.post('/login', { data: payload });
  }

  async getTokenForAdmin(email: string, password: string): Promise<string> {
    const res = await this.login({ email, password });
    const body = (await res.json()) as LoginResponse;
    return body.authorization;
  }
}
