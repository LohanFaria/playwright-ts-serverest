import { test, expect } from '@playwright/test';
import { generateUniqueUser, generateUniqueAdminUser, VALID_ADMIN } from '../../utils/test-data';
import type { UserListResponse, LoginResponse } from '../../utils/api-helpers';

test.describe('API - GET /usuarios', () => {
  test('deve retornar lista de usuários com status 200', async ({ request }) => {
    const response = await request.get('/usuarios');

    expect(response.status()).toBe(200);

    const body = (await response.json()) as UserListResponse;
    expect(body).toHaveProperty('quantidade');
    expect(body).toHaveProperty('usuarios');
    expect(typeof body.quantidade).toBe('number');
    expect(Array.isArray(body.usuarios)).toBe(true);
  });

  test('quantidade deve coincidir com o tamanho do array', async ({ request }) => {
    const response = await request.get('/usuarios');
    const body = (await response.json()) as UserListResponse;
    expect(body.usuarios.length).toBe(body.quantidade);
  });

  test('cada usuário deve ter os campos obrigatórios', async ({ request }) => {
    const response = await request.get('/usuarios');
    const body = (await response.json()) as UserListResponse;

    for (const user of body.usuarios) {
      expect(user).toHaveProperty('nome');
      expect(user).toHaveProperty('email');
      expect(user).toHaveProperty('administrador');
      expect(user).toHaveProperty('_id');
    }
  });
});

test.describe('API - POST /usuarios', () => {
  test('deve criar novo usuário com status 201', async ({ request }) => {
    const newUser = generateUniqueUser();
    const response = await request.post('/usuarios', { data: newUser });

    expect(response.status()).toBe(201);

    const body = (await response.json()) as { message: string; _id: string };
    expect(body.message).toBe('Cadastro realizado com sucesso');
    expect(body._id).toBeTruthy();

    // Limpeza: remove o usuário criado
    const loginRes = await request.post('/login', {
      data: { email: VALID_ADMIN.email, password: VALID_ADMIN.password },
    });
    const { authorization } = (await loginRes.json()) as LoginResponse;
    await request.delete(`/usuarios/${body._id}`, {
      headers: { Authorization: authorization },
    });
  });

  test('deve criar usuário administrador', async ({ request }) => {
    const adminUser = generateUniqueAdminUser();
    const response = await request.post('/usuarios', { data: adminUser });

    expect(response.status()).toBe(201);

    const body = (await response.json()) as { message: string; _id: string };
    expect(body._id).toBeTruthy();

    // Limpeza
    const loginRes = await request.post('/login', {
      data: { email: VALID_ADMIN.email, password: VALID_ADMIN.password },
    });
    const { authorization } = (await loginRes.json()) as LoginResponse;
    await request.delete(`/usuarios/${body._id}`, {
      headers: { Authorization: authorization },
    });
  });

  test('deve retornar 400 para email duplicado', async ({ request }) => {
    const user = generateUniqueUser();

    // Cria o usuário pela primeira vez
    const firstResponse = await request.post('/usuarios', { data: user });
    expect(firstResponse.status()).toBe(201);
    const firstBody = (await firstResponse.json()) as { _id: string };

    // Tenta criar novamente com o mesmo email
    const secondResponse = await request.post('/usuarios', { data: user });
    expect(secondResponse.status()).toBe(400);

    const secondBody = (await secondResponse.json()) as { message: string };
    expect(secondBody.message).toContain('Este email já está sendo usado');

    // Limpeza
    const loginRes = await request.post('/login', {
      data: { email: VALID_ADMIN.email, password: VALID_ADMIN.password },
    });
    const { authorization } = (await loginRes.json()) as LoginResponse;
    await request.delete(`/usuarios/${firstBody._id}`, {
      headers: { Authorization: authorization },
    });
  });

  test('deve retornar 400 quando nome está ausente', async ({ request }) => {
    const response = await request.post('/usuarios', {
      data: {
        email: `test.${Date.now()}@test.com`,
        password: 'Senha@123',
        administrador: 'false',
      },
    });

    expect(response.status()).toBe(400);
  });

  test('deve retornar 400 quando email está ausente', async ({ request }) => {
    const response = await request.post('/usuarios', {
      data: {
        nome: 'Usuario Sem Email',
        password: 'Senha@123',
        administrador: 'false',
      },
    });

    expect(response.status()).toBe(400);
  });

  test('deve retornar 400 com body vazio', async ({ request }) => {
    const response = await request.post('/usuarios', { data: {} });
    expect(response.status()).toBe(400);
  });
});
