# Wallety

[![CI](https://github.com/MatheusBorgesDev/wallety/actions/workflows/ci.yml/badge.svg)](https://github.com/MatheusBorgesDev/wallety/actions/workflows/ci.yml)

A digital wallet built on a double-entry ledger: a REST API where money is never created, destroyed or
corrupted, even under concurrent transfers and repeated requests, and a small web app that makes those
guarantees visible.

It is a portfolio project. The money is fake, and every visitor works inside a private sandbox.

**Status.** Version 1 is complete in code and runs locally with one command. It is not deployed: the deploy
jobs for the API (Cloud Run), the database (Neon) and the web app (Vercel) are written and have never run, so
there is no public URL yet and nothing in this README was measured in production.

## Try it in one minute

With Docker and nothing else:

```sh
git clone https://github.com/MatheusBorgesDev/wallety.git
cd wallety
docker compose up --build
```

That starts PostgreSQL, applies the migrations and starts the API, the webhook delivery process and the web
app. Then:

1. Open http://localhost:5173 and choose **Enter as demo**. No sign-up: a sandbox with a funded account and a
   sample recipient is created, and it expires in 24 hours.
2. On **Transfer**, tick "Send it twice at once, with the same key" and send. The screen shows both HTTP
   answers, one `201` and one replay, and the single transfer they produced.
3. On **Statement**, the debit appears once. The opening balance is there too, as an ordinary ledger entry
   coming from the system account.
4. On **Webhooks**, make the receiver fail the next two deliveries, send another transfer and watch the event
   go through "Retrying" to "Delivered" on the third attempt.

The API reference (Swagger UI) is at http://localhost:3000/docs: call `POST /v1/auth/demo`, paste the returned
`accessToken` into **Authorize** and try the routes. Set `API_PORT` and `WEB_PORT` to use other host ports.

## What it shows

| Guarantee | How it is enforced | How it is proven |
|---|---|---|
| Money is never created or destroyed | Every transfer writes entries that sum to zero. A deferred constraint trigger checks the sum at commit, so even direct SQL cannot break it. Money enters only as a transfer from a system account | Integration tests insert unbalanced entries with raw SQL and expect the commit to be refused |
| No overspending under concurrency | The balance is read under a row lock, or under `SERIALIZABLE` with retries | Twenty simultaneous transfers of 100 from an account holding 1000: exactly ten are accepted and the balance ends at 0 |
| A repeated request moves money once | One `Idempotency-Key` per transfer, claimed inside the transaction | Ten simultaneous requests with the same key produce one transfer; in the browser, a double send produces one debit |
| The ledger is append-only for the API | The database login of the API has no `UPDATE` or `DELETE` on transfers and ledger entries | Tests run each statement as that role and expect "permission denied" |
| One user cannot see or move what belongs to another | Every query filters by the caller; someone else's resource is answered exactly like a missing one (`404`) | An authorization matrix with one integration test per route. A route missing from the matrix fails the build |
| A webhook is sent if and only if the transfer committed | Transactional outbox: the event is written in the same transaction as the ledger entries, and the database refuses one without the other | Tests by raw SQL, and a rolled-back transfer that leaves no event |

A guard is only trusted after it was broken on purpose and seen failing: removing the lock, the triggers, the
grants or an ownership filter each turned the corresponding tests red.

## Architecture

```mermaid
flowchart LR
  browser["Web app<br/>React, static files"] -->|"REST /v1, bearer token"| api["API<br/>Express"]
  api -->|"transfer + outbox event<br/>in one transaction"| db[("PostgreSQL")]
  worker["Delivery process<br/>same image, own database login"] -->|"claims due events"| db
  worker -->|"signed POST, retries"| api
```

The delivery process posts to a receiver built into the API (`POST /webhooks/receiver`), which records what it
accepted. The API is hexagonal, and structural tests keep it that way:

| Layer | Path | What it holds |
|---|---|---|
| Domain | `api/src/domain` | Pure rules: building balanced entries, the balance rule, named errors. No database, no HTTP |
| Application | `api/src/application` | Use cases (`transferMoney`, registration, demo entry) and the ports they need. No I/O imports |
| Infrastructure | `api/src/infra` | Adapters: the ledger on PostgreSQL through Prisma, in three concurrency strategies; password hashing; tokens; rate limiter |
| HTTP | `api/src/http`, `api/src/routes` | One declaration per route. It validates the request with zod, registers the Express handler and generates the OpenAPI 3.1 document |
| Webhooks | `api/src/webhooks`, `api/src/worker.ts` | Signature, backoff and the delivery loop, run as a separate process |
| Web app | `web/` | Vite, React, TypeScript, CSS Modules, TanStack Query. Five screens in English and Brazilian Portuguese |

The web app talks to the API through a client generated from the OpenAPI document, and CI fails when the
committed client no longer matches the API.

### A transfer, end to end

1. The request is validated against the route's zod schema. Amounts cross the API as a string of an integer in
   minor units (`"1050"`), because JSON numbers lose precision above 2^53. Inside, money is a `BigInt`.
2. One transaction opens. The idempotency key is claimed first (`INSERT ... ON CONFLICT DO NOTHING`), scoped to
   the caller: a simultaneous request with the same key waits here and then receives the original transfer,
   marked `Idempotent-Replayed: true`. The same key with a different body is refused with `422`.
3. The accounts are loaded and locked according to the concurrency strategy. An account the caller may not
   debit is reported as not found.
4. The domain builds the two entries and checks the balance, which is derived from the ledger entries. There
   is no balance column to drift.
5. The entries and one `transfer.posted` outbox event are written. At commit, deferred triggers check that the
   entries sum to zero and that the transfer has its event.
6. After the commit, the delivery process picks the event up.

### Sandboxes and cleanup

Every user, demo or registered, lives in a sandbox, and transfers only happen inside one. That makes removal
possible without unbalancing the ledger: a whole sandbox is deleted in one transaction, both sides of every
transfer included, on the only database login allowed to delete. A demo sandbox expires after 24 hours: the
token is refused at that instant and the rows are removed afterwards. A registered user is removed after 30
days without signing in, and the web app says so.

## Webhooks

- **Outbox.** The event row is written in the same transaction as the ledger entries. No HTTP call happens
  inside a transaction; a structural test fails if the application layer imports anything that does I/O.
- **Delivery.** A separate process claims due events in a single statement (`FOR UPDATE SKIP LOCKED` plus a
  30-second lease), sends without an open transaction and records the result. Delivery is at least once.
- **Retries.** Exponential backoff of 1, 2, 4, 8 and 16 seconds. After six attempts the event is marked
  `FAILED`, with the last error, and stays visible in the API and on screen.
- **Signature.** `Wallety-Signature: t=<unix>,v1=<hex>`, an HMAC-SHA256 of `<t>.<body>`. The body is stored
  once as text and is byte-identical on every attempt, as is `Wallety-Event-Id`.
- **Receiver.** The receiver is built in. It verifies the signature in constant time over the raw body,
  refuses a timestamp more than five minutes off and deduplicates by event id. No visitor-supplied URL is ever
  called, which would turn a public demo into an open proxy (SSRF).

Because sender and receiver are the same project, they share one signing secret per environment. That
demonstrates the mechanism; a product with third-party receivers would hold one secret per endpoint.

## SERIALIZABLE versus pessimistic locking, measured

The ledger port has three interchangeable implementations, all held to the same test suites. They were run
under load on a GitHub-hosted runner (4 vCPUs, PostgreSQL 16.16 in a service container), twice, on 2026-11-25.
Median committed transfers per second with 16 clients, from run
[45720471786](https://github.com/MatheusBorgesDev/wallety/actions/runs/45720471786):

| Workload | Lock both accounts | Lock the debited account | `SERIALIZABLE` with retries |
|---|---:|---:|---:|
| High contention (4 accounts) | 280.4 | 399 | 126.1, with 320.8 retries per 100 transfers |
| Low contention (1000 accounts) | 456.5 | 501 | 536.3, with 2.3 retries per 100 transfers |
| Mixed | 426.1 | 488.1 | 205.4, with 162.2 retries per 100 transfers |

In both runs, locking only the debited account beat locking both in every group, and `SERIALIZABLE` was the
slowest strategy whenever transfers concentrated on a few accounts. Under low contention the strategies were
closer to each other than one run was to the other, so no ranking is claimed there. Median throughput of a
group moved by up to 31.6% between the two runs, which is why this README states an order and not a ratio.
These numbers describe a shared CI runner, not production hardware. Method, full tables, variation and limits:
[docs/concurrency-experiment.md](docs/concurrency-experiment.md).

## Decisions

| Decision | Why | Given up |
|---|---|---|
| Double-entry ledger with a derived balance | The ledger is the only source of truth; a balance cannot disagree with its history | A stored balance column, which is faster to read |
| Opening balance as a transfer from a system account | The sum of all entries stays zero. The negative balance of the system account is exactly the money in circulation | A one-sided "deposit" entry, or an opening balance column |
| Invariants in the database as well as in the code | A bug in the application cannot unbalance the ledger or separate a transfer from its event | Simpler migrations |
| Pessimistic locking in a fixed order as the default | Predictable under contention and free of deadlocks on crossing transfers. The experiment above is the evidence | `SERIALIZABLE` everywhere, which needs a retry loop and lost transfers under contention |
| Idempotency key in a header, scoped per user, with a hash of the body | A user cannot collide with, or probe for, someone else's key; reusing a key for a different request is detected | A global key in the request body |
| One declaration per route | Validation, routing and documentation cannot drift apart; a route outside the document fails a test | Hand-written OpenAPI |
| A sandbox per user | Expired data can be deleted whole, with the ledger still summing to zero | Transfers between two real users in the public deployment |
| Bearer token in `sessionStorage`, no cookie, no refresh token | The web app and the API are on different origins; without a cookie there is no CSRF. The token dies with the tab | Sessions that survive closing the tab |
| Rate limit counters in PostgreSQL | They hold across instances and restarts without adding Redis to version 1 | The speed of an in-memory store |
| Built-in webhook receiver | The retry mechanism is demonstrated without the server calling arbitrary URLs | Webhooks to endpoints registered by the visitor |
| Three database logins: API, delivery process, cleanup | Each process connects with the least privilege it needs; only the cleanup may delete | One connection string |
| Own two-language dictionary instead of an i18n library | Two languages and about a hundred strings; the Portuguese file is typed by the English one, so a missing translation does not compile | Plural rules and lazy loading |

## Threat model

| Threat | Mitigation |
|---|---|
| Reading or moving another user's money | Queries filter by the caller's identity; the use case refuses to debit an account the caller does not own; the answer is a `404` identical to a missing resource. Proven per route by the authorization matrix |
| Double spending through simultaneous requests | Balance check under lock or under `SERIALIZABLE`; concurrency tests against a real PostgreSQL |
| A retried or double-clicked request charging twice | Idempotency key claimed inside the transaction; replays are marked and create nothing, including no second webhook event |
| Tampering with history | The API's database login cannot update or delete transfers or ledger entries |
| Password guessing and sign-up abuse | Argon2id hashes (19 MiB, 2 passes). Limits counted in PostgreSQL, answered with `429` and `Retry-After`: login 20 per 5 minutes per address and 5 per 15 minutes per e-mail; sign-up and demo entry 5 per hour per address; a cap on live demo sandboxes |
| Finding out which e-mails are registered | An unknown e-mail and a wrong password get the same answer |
| Forged or downgraded tokens | HS256 with the algorithm, issuer and audience pinned on verification; tokens last two hours; a token of an expired sandbox is refused at once |
| Script injection in the web app stealing the token | Content-Security-Policy written at build time: nothing inline, no `data:` URI, scripts, styles and fonts from the same origin only, the API as the only allowed connection. The residual risk of a bearer token readable by script is accepted |
| Cross-origin calls from other sites | CORS allows only the listed origins; there is no cookie to ride on |
| Forged, altered or replayed webhook deliveries | HMAC over the raw body, constant-time comparison, five-minute timestamp window, deduplication by event id |
| The server being used to call arbitrary URLs | The only webhook destination is the built-in receiver; deliveries do not follow redirects |
| Leaking internals or credentials | One error shape with a stable code and a request id; an unexpected failure returns a fixed message. Logs have one JSON line per request and never contain headers or bodies. A process with a missing or short secret does not start, and the error never prints the value |
| Triggering the cleanup from outside | `POST /internal/purge` requires a secret compared in constant time before the database is touched |
| A compromised container | The runtime image has no shell and runs as a non-root user |
| Secrets in the repository | The whole history is scanned with gitleaks (`.gitleaks.toml`); the values in `docker-compose.yml` are local-only placeholders |

Known limits:

- Rate limits are per address, so people behind one address share them. Which proxy header to trust in
  production is configured and not yet verified.
- There are no refresh tokens and no revocation: a stolen token is valid until it expires, two hours at most
  (24 for a demo).
- Transfers are same-currency only, and two registered users cannot transfer to each other.
- Webhook delivery is at least once and unordered.

## Development

With Node 24 and Docker:

```sh
docker compose up -d postgres
cd api
cp .env.example .env   # then set USER, PASSWORD and the two secrets
npm ci
npm run generate
npx prisma migrate deploy
npm run dev
```

```sh
curl http://localhost:3000/health
```

The web app, against that API (set `CORS_ORIGINS="http://localhost:5173"` in `api/.env`):

```sh
cd web
npm ci
npm run dev
```

## Tests

On 2026-11-30 the suites had 101 unit and 186 integration tests for the API, and 36 unit and 17 end-to-end
tests for the web app, all passing in CI. The integration tests run against a real PostgreSQL database, and the
transfer suites run once per concurrency strategy. The end-to-end tests drive a browser against the whole
stack in containers: the demo flow with the double send, the webhook retries on screen, and axe with no
violations and no sideways scroll at 320 px on every screen, in both languages.

```sh
cd api
npm run lint
npm run typecheck
npm run test:unit          # no database needed
npm run test:integration   # needs the postgres container running
```

```sh
cd web
npm run lint
npm run typecheck
npm run test:unit
npm run check:api          # the typed client matches the API; needs `npm ci` in api/ and in web/tools/api-types/
npx playwright install chromium
npm run test:e2e           # needs `docker compose up --build` running
```

Sign-up is rate limited to five per hour per address and a run signs up twice, so the suite runs twice an
hour against the same stack. `docker compose down -v` starts over.

CI runs all of it on every pull request (lint, typecheck, unit tests, integration tests, a container build
that starts the whole stack, the web app checks and the end-to-end tests), and `main` only accepts pull
requests with every check green.

## Deployment

Not live yet. The intended setup: the API and the delivery process on Cloud Run from the same image,
PostgreSQL on Neon, the web app as static files on Vercel, each released by the CI workflow only after every
check passed, with migrations applied before the new revision. Details in [infra/README.md](infra/README.md).

## How it was built

I built this project by directing AI coding agents.

## License

[MIT](LICENSE)
