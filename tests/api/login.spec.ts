import { test, expect } from '@playwright/test';
import { VALID_ADMIN, INVALID_USER } from '../../utils/test-data';
import type { LoginResponse } from '../../utils/api-helpers';

test.describe('API - POST /login', () => {
  test('deve retornar token com credenciais válidas', async ({ request }) => {
    const response = await request.post('/login', {
      data: {
        email: VALID_ADMIN.email,
        password: VALID_ADMIN.password,
      },
    });

    expect(response.status()).toBe(200);

    const body = (await response.json()) as LoginResponse;
    expect(body.message).toBe('Login realizado com sucesso');
    expect(body.authorization).toMatch(/^Bearer\s.+/);
  });

  test('deve retornar 401 com credenciais inválidas', async ({ request }) => {
    const response = await request.post('/login', {
      data: {
        email: INVALID_USER.email,
        password: INVALID_USER.password,
      },
    });

    expect(response.status()).toBe(401);

    const body = (await response.json()) as { message: string };
    expect(body.message).toBeTruthy();
  });

  test('deve retornar 400 ao omitir email', async ({ request }) => {
    const response = await request.post('/login', {
      data: { password: 'qualquersenha' },
    });

    expect(response.status()).toBe(400);
  });

  test('deve retornar 400 ao omitir senha', async ({ request }) => {
    const response = await request.post('/login', {
      data: { email: VALID_ADMIN.email },
    });

    expect(response.status()).toBe(400);
  });

  test('deve retornar 400 com body vazio', async ({ request }) => {
    const response = await request.post('/login', { data: {} });
    expect(response.status()).toBe(400);
  });

  test('token gerado deve conceder acesso a rotas protegidas', async ({ request }) => {
    const loginRes = await request.post('/login', {
      data: { email: VALID_ADMIN.email, password: VALID_ADMIN.password },
    });
    const { authorization } = (await loginRes.json()) as LoginResponse;

    // POST /produtos requer autenticação de administrador
    const uniqueName = `Produto Teste ${Date.now()}`;
    const prodRes = await request.post('/produtos', {
      headers: { Authorization: authorization },
      data: {
        nome: uniqueName,
        preco: 99,
        descricao: 'Produto criado em teste automatizado',
        quantidade: 5,
      },
    });

    expect(prodRes.status()).toBe(201);

    // Limpeza: remove o produto criado
    const prodBody = (await prodRes.json()) as { _id: string };
    await request.delete(`/produtos/${prodBody._id}`, {
      headers: { Authorization: authorization },
    });
  });
});
