# Agendei

[![CI](https://github.com/lukinhapdm/agendei-react-angular/actions/workflows/ci.yml/badge.svg)](https://github.com/lukinhapdm/agendei-react-angular/actions/workflows/ci.yml)

Plataforma de agendamento online para pequenos negócios (barbearias, salões, estúdios). O cliente escolhe o serviço, vê os horários livres e agenda em poucos cliques. O dono gerencia agenda, serviços, expediente e acompanha métricas em tempo real.

Projeto de portfólio e de estudo, construído como **monorepo com dois front-ends em frameworks diferentes** (React e Angular) sobre o mesmo back-end Supabase, para comparar os dois ecossistemas resolvendo os mesmos problemas.

| App                        | Público  | Stack   | Produção                                                                                 |
| -------------------------- | -------- | ------- | ---------------------------------------------------------------------------------------- |
| [`apps/web`](apps/web)     | Clientes | React   | [agendei-react-angular.vercel.app](https://agendei-react-angular.vercel.app)             |
| [`apps/admin`](apps/admin) | Dono     | Angular | [agendei-react-angular-admin.vercel.app](https://agendei-react-angular-admin.vercel.app) |

## Screenshots

| Vitrine do negócio                                      | Escolha de dia e horário                                 |
| ------------------------------------------------------- | -------------------------------------------------------- |
| ![Vitrine do negócio](docs/screenshots/web-vitrine.png) | ![Escolha de horário](docs/screenshots/web-horarios.png) |

| Confirmação                                          | Meus agendamentos (tema escuro)                                         |
| ---------------------------------------------------- | ----------------------------------------------------------------------- |
| ![Confirmação](docs/screenshots/web-confirmacao.png) | ![Meus agendamentos](docs/screenshots/web-meus-agendamentos-escuro.png) |

## Funcionalidades

**Cliente (web)**

- Vitrine pública por link (`/b/:slug`) com serviços, preços e horário de funcionamento
- Horários livres calculados no banco, sempre no fuso do negócio, independente do fuso do navegador
- Login sem senha por link mágico, voltando exatamente para o horário escolhido
- Confirmação com validação (Zod) e aviso quando outra pessoa reserva o horário antes
- "Meus agendamentos" com cancelamento otimista
- Tema automático, claro ou escuro

**Dono (admin)**

- Cadastro e onboarding do negócio (nome, link público, fuso)
- CRUD de serviços com duração múltipla de 5 min e preço em centavos
- Expediente semanal com vários intervalos por dia e folgas
- Agenda diária e semanal com mudança de status e **novos agendamentos em tempo real**
- Dashboard com métricas, gráfico e ranking de serviços

## Arquitetura

```mermaid
flowchart LR
  subgraph Monorepo["Monorepo (pnpm + Turborepo)"]
    web["apps/web<br/>React 19 + Vite"]
    admin["apps/admin<br/>Angular 22"]
    shared["packages/shared<br/>tipos do banco, Zod, datas"]
    web --> shared
    admin --> shared
  end

  subgraph Supabase
    auth["Auth<br/>link mágico / senha"]
    db[("Postgres<br/>RLS + constraints")]
    rpc["RPCs<br/>get_available_slots<br/>book_appointment"]
    rt["Realtime"]
    rpc --> db
    db --> rt
  end

  web -->|supabase-js| auth & rpc & db
  admin -->|supabase-js| auth & db
  rt -->|novos agendamentos| admin

  gh["GitHub Actions<br/>lint, tipos, testes, e2e"] -.->|a cada push| Monorepo
  vercel["Vercel<br/>2 projetos"] -.->|deploy da main| web & admin
```

### Fluxo de agendamento

```mermaid
sequenceDiagram
  actor C as Cliente
  participant W as Web (React)
  participant A as Supabase Auth
  participant DB as Postgres
  participant AD as Admin (Angular)

  C->>W: escolhe serviço e dia
  W->>DB: rpc get_available_slots
  DB-->>W: horários livres (UTC)
  C->>W: escolhe horário e "Continuar"
  W->>A: signInWithOtp (link mágico)
  A-->>C: e-mail com link
  C->>W: abre o link (sessão + mesma URL)
  C->>W: confirma nome e telefone
  W->>DB: rpc book_appointment
  alt horário ainda livre
    DB-->>W: agendamento pendente
    DB-)AD: Realtime: novo agendamento
  else outra pessoa reservou antes
    DB-->>W: slot_unavailable
    W-->>C: aviso + horários atualizados
  end
```

### Decisões principais

- **Regras de negócio no banco.** Sobreposição de horários é impedida por uma constraint `EXCLUDE` com `tstzrange`; permissões são políticas RLS; agendar só é possível pela RPC `book_appointment`. Os apps apenas exibem: mesmo uma chamada direta à API não fura as regras.
- **Multi-tenant por `business_id`.** Cada dono só enxerga e altera os dados do próprio negócio (`is_business_owner()` nas políticas).
- **Tempo e dinheiro sem ambiguidade.** Horários gravados em UTC e exibidos no fuso do negócio (`@date-fns/tz`); valores em centavos.
- **Tipos de ponta a ponta.** Os tipos TypeScript são gerados do schema do Postgres e compartilhados pelo `packages/shared`; os `select` do supabase-js inferem o formato dos embeds.
- **Estado na URL (web).** Serviço, dia e horário ficam na query string: o link pode ser compartilhado, o botão voltar funciona e o login por link mágico devolve o cliente ao mesmo ponto.
- **Organização por features.** Cada feature tem `data/` (repository + queries) isolando o acesso ao Supabase das telas.

### Modelo de dados

```mermaid
erDiagram
  profiles ||--o| businesses : "é dono de"
  businesses ||--o{ services : oferece
  businesses ||--o{ working_hours : "abre em"
  businesses ||--o{ time_off : "fecha em"
  businesses ||--o{ appointments : recebe
  services ||--o{ appointments : "é agendado em"
  profiles ||--o{ appointments : agenda

  profiles {
    uuid id PK "= auth.users.id"
    text full_name
    text phone
    user_role role "owner | customer"
  }
  businesses {
    uuid id PK
    text slug UK
    text timezone
    uuid owner_id FK
  }
  services {
    uuid id PK
    int duration_min "múltiplo de 5"
    int price_cents
    bool active
  }
  working_hours {
    smallint weekday "0 = domingo"
    time start_time
    time end_time
  }
  time_off {
    timestamptz starts_at
    timestamptz ends_at
  }
  appointments {
    uuid id PK
    timestamptz starts_at
    timestamptz ends_at
    appointment_status status "pending | confirmed | cancelled | completed"
  }
```

## Stack

| Camada    | Tecnologias                                                                                     |
| --------- | ----------------------------------------------------------------------------------------------- |
| Web       | React 19, Vite, TypeScript, React Router 7, TanStack Query 5, React Hook Form + Zod, Tailwind 4 |
| Admin     | Angular 22 (standalone, zoneless, Signals, `resource()`), Reactive Forms, Angular Material 3    |
| Shared    | Tipos gerados do Supabase, schemas Zod, `date-fns` + `@date-fns/tz`                             |
| Back-end  | Supabase: Postgres, Auth, Realtime, RLS, RPCs em SQL                                            |
| Qualidade | ESLint (flat config), Prettier, Vitest, Testing Library, Playwright, GitHub Actions             |
| Entrega   | pnpm workspaces, Turborepo, Vercel                                                              |

## Estrutura

```text
apps/
  web/                 React: features/{business,booking,auth,appointments,profile}, core/, e2e/
  admin/               Angular: features/{agenda,services,schedule,dashboard,...}, core/, shared/
packages/
  shared/              tipos do banco, schemas Zod, utilitários de data e slug
supabase/
  migrations/          0001..0009: tabelas, RLS, RPCs, realtime
  seed.sql             dados de demonstração (Barbearia Demo)
  reset.sql            zera os dados mantendo os usuários de demonstração
.github/workflows/     CI
```

## Como rodar

Pré-requisitos: Node 22+, pnpm 10 e um projeto Supabase (o plano Free basta).

```bash
pnpm install
```

**Banco:** no SQL Editor do Supabase, rode os arquivos de `supabase/migrations` em ordem. Para dados de exemplo, crie os usuários `dono@agendei.dev` e `cliente@agendei.dev` em Authentication → Users e rode `supabase/seed.sql`.

**Variáveis:** copie os `.env.example` e preencha com a URL e a publishable key do projeto (Project Settings → API Keys).

```bash
cp apps/web/.env.example apps/web/.env.local
```

```bash
cp apps/admin/.env.example apps/admin/.env.local
```

**Comandos** (na raiz):

| Comando         | O que faz                                                 |
| --------------- | --------------------------------------------------------- |
| `pnpm dev`      | web em `localhost:5173` e admin em `localhost:4200`       |
| `pnpm test`     | testes unitários (Vitest) dos três pacotes                |
| `pnpm test:e2e` | testes e2e do web (Playwright) com Supabase simulado      |
| `pnpm check`    | formatação, lint, tipos, testes e build (o mesmo do CI)   |
| `pnpm db:types` | regenera os tipos do banco (`SUPABASE_DB_URL=<postgres>`) |

## Qualidade

- **Unitários:** schema de agendamento, conversões de fuso (incluindo virada de dia), slug, formatação, proteção contra open redirect e o formulário de confirmação com Testing Library.
- **E2E:** fluxo completo de agendamento com login por link mágico, conflito de horário, cancelamento e rotas protegidas. O Supabase é simulado por um banco em memória (`apps/web/e2e/fixtures`), então a suíte é determinística e roda no CI sem segredos. O navegador roda em outro fuso para provar que os horários seguem o do negócio.
- **CI:** dois jobs paralelos no GitHub Actions a cada push e pull request.

## Aprendizados

- **React x Angular lado a lado:** `useState`/Context x Signals/serviços, `useQuery` x `resource()`, loaders x guards, React Hook Form + Zod x Reactive Forms. Os conceitos são os mesmos; mudam a ergonomia e onde fica o estado.
- **Banco como fonte da verdade:** constraints e RLS eliminam uma classe inteira de bugs de concorrência e permissão que seria difícil cobrir só no front.
- **Fuso horário é regra de negócio:** "hoje" e "09:00" dependem do fuso do estabelecimento, não do navegador; isso precisou de testes específicos.
- **RLS falha em silêncio:** um `UPDATE` bloqueado retorna 0 linhas em vez de erro; o código precisa checar o resultado.
- **Tree-shaking não é automático:** um schema Zod no pacote compartilhado inflou o bundle do admin em 430 KB até o pacote declarar `"sideEffects": false`.
- **Ferramentas de teste têm limites:** o relógio falso do Playwright quebra subclasses de `Date` (como o `TZDate`); os testes passaram a ser relativos à data real.
- **Turborepo em modo estrito:** variáveis de ambiente não declaradas não chegam às tarefas, o que exigiu `env`/`passThroughEnv` para o Playwright no CI.
