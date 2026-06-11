# playwright-ts-serverest

![CI](https://github.com/LohanFaria/playwright-ts-serverest/actions/workflows/playwright.yml/badge.svg)
![Playwright](https://img.shields.io/badge/Playwright-1.47-45ba4b?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178c6?logo=typescript&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-20-339933?logo=nodedotjs&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow)

Framework de testes E2E completo para o [ServeRest](https://serverest.dev), cobrindo interface web e API REST com Playwright, TypeScript e Page Object Model.

---

## Sumário

- [Stack](#stack)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Executando os Testes](#executando-os-testes)
- [Relatórios](#relatórios)
- [CI/CD](#cicd)
- [Cenários Cobertos](#cenários-cobertos)
- [Decisões de Arquitetura](#decisões-de-arquitetura)

---

## Stack

| Ferramenta | Versão | Função |
|------------|--------|--------|
| [Playwright](https://playwright.dev) | ^1.47 | Framework de testes E2E e API |
| [TypeScript](https://www.typescriptlang.org) | ^5.5 | Tipagem estática (modo strict) |
| [Allure](https://allurereport.org) | ^3.x | Relatórios ricos com histórico |
| GitHub Actions | — | CI/CD com sharding paralelo |

---

## Estrutura do Projeto

```
playwright-ts-serverest/
├── .github/
│   └── workflows/
│       └── playwright.yml        # CI com 2 shards paralelos
├── pages/                        # Page Object Model
│   ├── BasePage.ts               # Classe abstrata base
│   ├── LoginPage.ts              # Página de login
│   └── ProductsPage.ts           # Página de produtos/home
├── tests/
│   ├── api/                      # Testes de API (APIRequestContext)
│   │   ├── login.spec.ts
│   │   └── usuarios.spec.ts
│   └── ui/                       # Testes E2E de interface
│       ├── login.spec.ts
│       └── products.spec.ts
├── utils/
│   ├── api-helpers.ts            # Utilitários e tipos de API
│   ├── fixtures.ts               # Fixtures customizadas
│   └── test-data.ts              # Dados e factories de teste
├── playwright.config.ts          # Configuração do Playwright
├── tsconfig.json                 # TypeScript strict mode
└── package.json
```

---

## Pré-requisitos

- Node.js 18 ou superior
- npm 9+

---

## Instalação

```bash
# Clone o repositório
git clone https://github.com/LohanFaria/playwright-ts-serverest.git
cd playwright-ts-serverest

# Instale as dependências
npm install

# Instale os browsers do Playwright
npx playwright install
```

---

## Executando os Testes

```bash
# Todos os testes (UI + API)
npm test

# Somente testes de interface
npm run test:ui

# Somente testes de API
npm run test:api

# Com interface gráfica do browser
npm run test:headed

# Modo debug interativo
npm run test:debug

# Verificação de tipos TypeScript
npm run lint
```

---

## Relatórios

### Playwright HTML Report

Gerado automaticamente após cada execução:

```bash
npx playwright show-report
```

### Allure Report

```bash
# Servir os resultados ao vivo (abre no browser)
npm run allure:serve

# Gerar relatório estático
npm run allure:generate

# Abrir relatório gerado
npm run allure:open
```

---

## CI/CD

O workflow do GitHub Actions executa os testes em **2 shards paralelos**, reduzindo o tempo total de execução à metade.

### Fluxo

```
Push/PR → [Shard 1 | Shard 2] → Merge Allure Results → Relatório Final
```

### Jobs

| Job | Descrição |
|-----|-----------|
| `test (shard 1/2)` | Executa metade dos testes no Ubuntu |
| `test (shard 2/2)` | Executa outra metade em paralelo |
| `allure-report` | Combina resultados e gera relatório HTML |

Os artefatos ficam disponíveis por **30 dias** na aba Actions do GitHub.

---

## Cenários Cobertos

### UI — Login (`tests/ui/login.spec.ts`)

| # | Cenário |
|---|---------|
| 1 | Login com credenciais válidas → redireciona para home |
| 2 | Login com credenciais inválidas → exibe mensagem de erro |
| 3 | Envio com email vazio → permanece na página de login |
| 4 | Envio com senha vazia → permanece na página de login |
| 5 | Envio com campos vazios → permanece na página de login |
| 6 | Redirect correto para área de admin |

### UI — Produtos (`tests/ui/products.spec.ts`)

| # | Cenário |
|---|---------|
| 1 | Exibe produtos após login |
| 2 | Lista ao menos um produto |
| 3 | Cabeçalho da página visível |
| 4 | Logout redireciona para /login |
| 5 | Sessão persiste ao recarregar |

### API — POST /login (`tests/api/login.spec.ts`)

| # | Cenário |
|---|---------|
| 1 | Retorna Bearer token com credenciais válidas |
| 2 | Retorna 401 com credenciais inválidas |
| 3 | Retorna 400 ao omitir email |
| 4 | Retorna 400 ao omitir senha |
| 5 | Retorna 400 com body vazio |
| 6 | Token concede acesso a rotas protegidas |

### API — /usuarios (`tests/api/usuarios.spec.ts`)

| # | Cenário |
|---|---------|
| 1 | GET /usuarios retorna lista com status 200 |
| 2 | Campo `quantidade` bate com tamanho do array |
| 3 | Cada usuário possui campos obrigatórios |
| 4 | POST /usuarios cria usuário comum (201) |
| 5 | POST /usuarios cria usuário admin (201) |
| 6 | POST /usuarios retorna 400 para email duplicado |
| 7 | POST /usuarios retorna 400 sem nome |
| 8 | POST /usuarios retorna 400 sem email |
| 9 | POST /usuarios retorna 400 com body vazio |

---

## Decisões de Arquitetura

**Page Object Model**: cada página tem sua própria classe, herdando de `BasePage`. Seletores ficam encapsulados nos page objects; os testes contêm apenas lógica de asserção.

**Fixtures customizadas**: `utils/fixtures.ts` estende as fixtures nativas do Playwright. A fixture `authenticatedProductsPage` realiza login automaticamente antes de cada teste que precise de autenticação.

**Sharding**: o CI divide os testes em 2 shards sem duplicação de browser — cada shard recebe uma fatia dos spec files e executa em paralelo, reduzindo o tempo de CI pela metade.

**TypeScript strict**: `strict: true` no `tsconfig.json` garante verificação de nulos, tipagem explícita e ausência de `any` implícito em todo o projeto.

**Zero dependências pagas**: Playwright, TypeScript e Allure são todos open-source; o relatório é hospedado como artefato no próprio GitHub Actions.

---

## Licença

MIT
