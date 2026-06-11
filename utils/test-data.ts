export const VALID_ADMIN = {
  email: 'fulano@qa.com.br',
  password: 'teste',
} as const;

export const INVALID_USER = {
  email: 'usuario.inexistente@test.com',
  password: 'senhaerrada',
} as const;

export function generateUniqueUser() {
  const ts = Date.now();
  return {
    nome: `Usuario Teste ${ts}`,
    email: `testuser.${ts}@automation.com`,
    password: 'Senha@123',
    administrador: 'false',
  };
}

export function generateUniqueAdminUser() {
  const ts = Date.now();
  return {
    nome: `Admin Teste ${ts}`,
    email: `admin.${ts}@automation.com`,
    password: 'Senha@123',
    administrador: 'true',
  };
}
