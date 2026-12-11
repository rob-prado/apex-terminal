# Apex Terminal — Módulo de Reservas

Sistema de reservas para recursos executivos (Salas VIP, Hangares e Portões), dividido em API NestJS (`backend/`) e interface Next.js 15 (`frontend/`), com controle de acesso por perfil (`ADMIN`, `AGENT`, `VIEWER`) e proteção contra conflito concorrente de horários.

## Requisitos

- Node.js `^20.19.0 || >=22.12.0`
- npm

## Variáveis de ambiente

### Backend (`backend/.env`)

Copie o exemplo com `cp backend/.env.example backend/.env`:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="change-me-local-dev-secret"
PORT=3333
```

- `JWT_SECRET` é obrigatório — se estiver vazio ou ausente, a API recusa subir. Troque o valor padrão em qualquer ambiente fora do local.

### Frontend (`frontend/.env`)

Copie o exemplo com `cp frontend/.env.example frontend/.env`:

```env
API_URL="http://localhost:3333"
SESSION_COOKIE_SECURE="false"
```

- `API_URL` é usada apenas no servidor (Server Components e Server Actions).
- `SESSION_COOKIE_SECURE` controla a flag `Secure` do cookie de sessão (`false` para rodar em `http://localhost`, `true` em HTTPS).

## Como rodar

### 1. Backend

```bash
cd backend
cp .env.example .env
npm ci
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

- API: `http://localhost:3333`
- Swagger: `http://localhost:3333/docs`

> **Atenção:** rode sempre `npx prisma migrate deploy` e não `npx prisma db push`. O índice único parcial que impede duas reservas ocupando o mesmo slot está em SQL dentro da migration, e um `db push` pode remover essa constraint.
>
> Se quiser resetar os dados depois de testar confirmações e cancelamentos, apague `backend/prisma/dev.db` e rode `npx prisma migrate deploy && npx prisma db seed` de novo.

### 2. Frontend

Em outro terminal:

```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

- Interface: `http://localhost:3000` (redireciona para `/login` se não houver sessão ativa).

## Como rodar os testes e validações

### Backend

```bash
cd backend
npm test
```

A suíte (Vitest — unitários, integração com SQLite e concorrência HTTP) usa um banco isolado (`prisma/test.db`) recriado automaticamente pelo `globalSetup`, sem mexer no `dev.db`. Os arquivos rodam em sequência (`fileParallelism: false`) pra evitar lock de escrita no SQLite.

### Frontend

```bash
cd frontend
npx tsc --noEmit
npm run lint
npm run build
```

## Credenciais de demonstração

Todas as contas criadas pelo seed usam a senha **`apex1234`**:

| Perfil | E-mail | Acesso |
|---|---|---|
| `ADMIN` | `robert@apex.aero` | Leitura e gestão completa (criar, confirmar, check-in e cancelar) |
| `AGENT` | `raquell@apex.aero` | Leitura e gestão completa (criar, confirmar, check-in e cancelar) |
| `VIEWER` | `luiz@apex.aero` | Somente leitura (ações ocultas na tela e bloqueadas com `403` na API) |

## Roteiro rápido pra testar as regras

1. **Somente leitura (`VIEWER`):** entre com `luiz@apex.aero`. Dá pra filtrar por status e data (fuso `America/Sao_Paulo`), navegar na paginação e abrir o detalhe da reserva, mas sem botões de ação. Acessar `/reservations/new` redireciona de volta pra lista, e a API também bloqueia `POST /reservations` e `GET /passengers` com `403`.
2. **Fluxo normal (`AGENT` ou `ADMIN`):** faça logout e entre com `raquell@apex.aero`. Crie uma reserva em `/reservations/new` (nasce como `PENDING`), abra o detalhe e teste confirmar (`CONFIRMED`), fazer check-in (`CHECKED_IN`) ou cancelar.
3. **Conflito de slot (`409`):** o seed já deixa duas reservas `PENDING` apontando pro mesmo slot (`slot-vip-alpha`). Confirme uma delas e tente confirmar a segunda — o banco barra o conflito e a tela mostra o aviso.
4. **Janela de cancelamento (`422`):** tente cancelar a reserva iminente criada pelo seed (`res-imminent-01`), que tem menos de 4h de antecedência.
5. **Evento de domínio:** ao confirmar qualquer reserva, o backend imprime o disparo de `ReservationConfirmedEvent` no console logo após salvar no banco.

## Decisões técnicas e trade-offs

- **Domínio e organização de pastas:** concentrei as regras de transição e a janela de 4h na entidade `Reservation` e usei `Either` nos casos de uso pra devolver erros tipados sem depender de exceções soltas. `Slot` e `Passenger` ficaram simples de propósito, só com os dados necessários. Dentro de `reservations/`, deixei a estrutura mais plana (`domain/` e `infra/http`) e concentrei os endpoints no `ReservationsController` em vez de separar um controller por rota em `interfaces/http`, mantendo guards, rotas e tags do Swagger coesos sem boilerplate.
- **Status `COMPLETED`:** a transição `complete()` e o bloqueio de alteração depois de concluída estão implementados e testados na entidade, mas não criei endpoint `PATCH /reservations/:id/complete` nem cron job pra manter exatamente os 6 endpoints pedidos no escopo.
- **Race condition no conflito de slot:** tratei em dois pontos. Primeiro, o caso de uso consulta `isSlotOccupied` pra falhar rápido com erro de domínio. Segundo, pra segurar requisições simultâneas, criei um índice único parcial no SQLite (`WHERE status IN ('CONFIRMED', 'CHECKED_IN', 'COMPLETED')`) e traduzo erro `P2002` do Prisma para `SlotNotAvailableError` (`409`). Além disso, o update de status usa condição (`saveWithExpectedStatus`) pra evitar que duas confirmações paralelas da mesma reserva sobrescrevam uma à outra ou disparem `ReservationConfirmedEvent` duas vezes.
- **Consultas separadas da escrita:** a listagem paginada, filtros e detalhe passam pelo `ReservationsQueryService` direto no Prisma, pra não poluir os repositórios de domínio com queries de leitura. `GET /slots` filtra apenas horários futuros e calcula disponibilidade com `_count`.
- **SQLite e fuso horario:** subi com SQLite pra não exigir Docker no setup. O seed gera datas relativas ao momento em que roda usando offset `-03:00` (`America/Sao_Paulo`), garantindo que sempre existam slots futuros e a reserva dentro da janela de 4h.
- **Autenticação no Next.js (`HttpOnly` cookie + middleware):** salvei o JWT num cookie `HttpOnly` via Server Action pra não deixar o token acessível no `localStorage` e permitir que Server Components e `middleware.ts` leiam a sessão direto no servidor. Quando a API retorna `401`, o `apiFetch` redireciona pra `/logout?reason=expired` (Route Handler que limpa o cookie e devolve `303`), evitando loop com o middleware.
- **Server vs. Client Components:** listagem (`/reservations`) e detalhe (`/reservations/[id]`) são Server Components porque apenas leem dados autenticados no servidor, evitando expor o token ou enviar JavaScript desnecessário ao navegador. O uso de `"use client"` fica restrito aos formulários (`/login` e `/reservations/new`), aos botões de transição de status (que controlam estado pendente e o diálogo de confirmação antes de cancelar) e ao `error.tsx`.
- **Paginação na URL e uso de `cache()` / `revalidatePath`:** preferi paginação via query string (`status`, `date`, `page`) em vez de scroll infinito porque preserva filtros ao navegar e funciona direto em Server Components. `getSession()` usa `React.cache()` pra evitar ler o cookie mais de uma vez na mesma requisição; como as páginas autenticadas são dinâmicas (`cookies()` + `no-store`), o `revalidatePath` nas Server Actions serve principalmente pra invalidar o Router Cache do cliente e atualizar a tela na hora.

## O que eu faria diferente com mais tempo

- **PostgreSQL + Outbox:** trocar SQLite por PostgreSQL (tirando o lock de arquivo em escrita concorrente) e gravar os eventos de domínio numa tabela de outbox na mesma transação antes de publicar num broker.
- **Ciclo completo com `COMPLETED`:** expor endpoint ou rotina agendada pra concluir reservas após o horário final do slot e colocar exemplos de todos os 5 status no seed.
- **Padronização de erros e validações:** centralizar o mapeamento de erros HTTP num Exception Filter único com códigos estáveis (pra não depender de texto de mensagem no `409` do frontend), validar datas de calendário reais no filtro `date` (barrando valores como `2026-99-99`) e bloquear criação em slots já encerrados direto no `CreateReservationUseCase`.
- **DTO próprio no detalhe:** desacoplar o `ReservationDetailPresenter` do tipo gerado pelo Prisma.
- **Refresh token, E2E e logs:** trocar o JWT de 24h por access token curto com refresh token rotativo, cobrir os fluxos principais com Playwright e estruturar logs em JSON com `correlationId`.
