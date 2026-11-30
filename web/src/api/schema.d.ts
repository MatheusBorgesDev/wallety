// Generated from the OpenAPI document of the API by tools/api-types. Do not edit.

export interface paths {
    "/health/live": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Liveness: the process is up
         * @description Does not touch the database.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The process is up */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {string} */
                            status: "ok";
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Readiness: the API can reach the database */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Ready */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {string} */
                            status: "ok";
                            /** @enum {string} */
                            db: "ok";
                        };
                    };
                };
                /** @description The database is unreachable */
                503: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {string} */
                            status: "error";
                            /** @enum {string} */
                            db: "down";
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/auth/register": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create a user
         * @description Creates the user inside a sandbox of its own, with a funded account and a sample recipient to transfer to. The opening balance is a regular transfer out of the system account.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: email */
                        email: string;
                        /** @description 10 to 128 characters */
                        password: string;
                        displayName: string;
                    };
                };
            };
            responses: {
                /** @description The user was created and is signed in */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Session"];
                    };
                };
                /** @description The request failed validation */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
                /** @description The email is already registered */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Too many requests */
                429: {
                    headers: {
                        /** @description Seconds to wait before trying again */
                        "Retry-After"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/auth/demo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Start a demo: no sign-up, removed after 24 hours
         * @description Creates a throwaway user in a sandbox of its own, with a funded account and a sample recipient, and signs it in. The token lasts as long as the sandbox. After 24 hours the token is refused at once and the sandbox is removed with everything in it.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The demo user was created and is signed in */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DemoSession"];
                    };
                };
                /** @description Too many requests */
                429: {
                    headers: {
                        /** @description Seconds to wait before trying again */
                        "Retry-After"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
                /** @description Too many demos are running; try again later */
                503: {
                    headers: {
                        /** @description Seconds to wait */
                        "Retry-After"?: string;
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sign in
         * @description An unknown email and a wrong password get the same answer.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: email */
                        email: string;
                        password: string;
                    };
                };
            };
            responses: {
                /** @description Signed in */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Session"];
                    };
                };
                /** @description The request failed validation */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
                /** @description Invalid email or password */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Too many requests */
                429: {
                    headers: {
                        /** @description Seconds to wait before trying again */
                        "Retry-After"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The signed-in user and how long the session lasts */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The signed-in user */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            user: components["schemas"]["User"];
                            sandbox: {
                                /** @enum {string} */
                                kind: "DEMO" | "REGISTERED";
                                /**
                                 * Format: date-time
                                 * @description When the sandbox and everything in it is removed
                                 */
                                expiresAt: string | null;
                            };
                            session: {
                                /** Format: date-time */
                                expiresAt: string;
                            };
                        };
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/accounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** My accounts, with their balances */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The caller's accounts */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            accounts: components["schemas"]["Account"][];
                        };
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Open an account
         * @description The account starts empty: money only enters it through a transfer. At most 5 accounts per user.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        name: string;
                        /** @description ISO 4217 code */
                        currency: string;
                    };
                };
            };
            responses: {
                /** @description The account was opened */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Account"];
                    };
                };
                /** @description The request failed validation */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
                /** @description Unsupported currency, or the account limit was reached */
                422: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/accounts/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** One of my accounts */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The account */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Account"];
                    };
                };
                /** @description The request failed validation */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
                /** @description No such account, or it belongs to someone else */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/accounts/{id}/entries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Ledger entries of one of my accounts, newest first
         * @description Cursor pagination: pass `nextCursor` of one page as `cursor` to get the next.
         */
        get: {
            parameters: {
                query?: {
                    limit?: number;
                    cursor?: string;
                };
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description A page of entries */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            entries: components["schemas"]["LedgerEntry"][];
                            /** @description Null on the last page */
                            nextCursor: string | null;
                        };
                    };
                };
                /** @description The request failed validation */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
                /** @description No such account, or it belongs to someone else */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/recipients": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Accounts I can transfer to
         * @description Accounts of the caller's sandbox that belong to someone else. No balances.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Possible destinations */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            recipients: {
                                /** Format: uuid */
                                accountId: string;
                                accountName: string;
                                /** @description ISO 4217 code */
                                currency: string;
                                ownerName: string;
                            }[];
                        };
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/transfers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Transfer money between two accounts
         * @description Atomic: the debit, the credit and the outgoing event are written in one transaction, or nothing is. Safe to repeat: the same `Idempotency-Key` with the same body returns the original transfer and moves no money again.
         */
        post: {
            parameters: {
                query?: never;
                header: {
                    /** @description Chosen by the client, unique per intended transfer. 1 to 128 printable ASCII characters */
                    "idempotency-key": string;
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * Format: uuid
                         * @description One of the caller's accounts
                         */
                        fromAccountId: string;
                        /**
                         * Format: uuid
                         * @description An account of the caller, or one listed by `GET /v1/recipients`
                         */
                        toAccountId: string;
                        /** @description Positive integer in minor units (cents), as a string */
                        amount: string;
                    };
                };
            };
            responses: {
                /** @description This key had already posted this transfer; nothing was written again */
                200: {
                    headers: {
                        /** @description `true` */
                        "Idempotent-Replayed"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Transfer"];
                    };
                };
                /** @description The transfer was posted */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Transfer"];
                    };
                };
                /** @description The request failed validation */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
                /** @description An account does not exist, belongs to someone else, or cannot receive this transfer */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Insufficient funds, same account on both sides, different currencies, or the key was used with another body */
                422: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/transfers/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A transfer that moved money through one of my accounts */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The transfer */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Transfer"];
                    };
                };
                /** @description The request failed validation */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
                /** @description No such transfer, or none of its accounts is the caller's */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/webhook-events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Outgoing events of my sandbox and what happened to each delivery */
        get: {
            parameters: {
                query?: {
                    limit?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Newest first */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            events: components["schemas"]["WebhookEvent"][];
                        };
                    };
                };
                /** @description The request failed validation */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/webhook-receiver/failures": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Make the built-in receiver refuse the next deliveries of my sandbox
         * @description Lets the retries and their backoff be observed. Zero turns the simulation off.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        failures: number;
                    };
                };
            };
            responses: {
                /** @description The receiver will refuse that many deliveries */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            failures: number;
                        };
                    };
                };
                /** @description The request failed validation */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
                /** @description Missing, invalid or expired access token */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/receiver": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Built-in webhook receiver
         * @description Where this deployment delivers its own events. It has no login: it accepts only a delivery whose signature is valid and recent.
         */
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description The event id, the same in every attempt */
                    "wallety-event-id"?: string;
                    "wallety-event-type"?: string;
                    /** @description Attempt number, starting at 1 */
                    "wallety-delivery-attempt"?: string;
                    /** @description `t=<unix seconds>,v1=<hex>`: HMAC-SHA256, with the signing secret, of `<t>.<raw body>` */
                    "wallety-signature"?: string;
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["TransferPostedEvent"];
                };
            };
            responses: {
                /** @description The event was recorded, or had already been */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            received: true;
                            duplicate: boolean;
                        };
                    };
                };
                /** @description The request failed validation */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["Error"];
                    };
                };
                /** @description The signature is missing, invalid or too old */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Simulated failure, requested through the receiver failure control */
                503: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export interface webhooks {
    "transfer.posted": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * A transfer was posted to the ledger
         * @description Written in the same database transaction as the ledger entries and delivered afterwards by a separate process, at least once: a receiver must deduplicate on the event id. Order between events is not guaranteed.
         */
        post: {
            parameters: {
                query?: never;
                header: {
                    /** @description The event id, the same in every attempt */
                    "wallety-event-id": string;
                    "wallety-event-type": string;
                    /** @description Attempt number, starting at 1 */
                    "wallety-delivery-attempt": string;
                    /** @description `t=<unix seconds>,v1=<hex>`: HMAC-SHA256, with the signing secret, of `<t>.<raw body>` */
                    "wallety-signature": string;
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["TransferPostedEvent"];
                };
            };
            responses: {
                /** @description The event was accepted. Any 2xx status counts as delivered */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export interface components {
    schemas: {
        TransferPostedEvent: {
            /**
             * Format: uuid
             * @description Event id. The same in every delivery attempt: use it to deduplicate
             */
            id: string;
            /** @enum {string} */
            type: "transfer.posted";
            /** Format: date-time */
            createdAt: string;
            data: {
                /** Format: uuid */
                transferId: string;
                /** Format: uuid */
                sandboxId: string;
                entries: {
                    /** Format: uuid */
                    accountId: string;
                    /** @description Signed integer in minor units: negative is a debit, positive is a credit */
                    amount: string;
                    currency: string;
                }[];
            };
        };
        Session: {
            user: components["schemas"]["User"];
            /** @description Send it as `Authorization: Bearer <token>` */
            accessToken: string;
            /** @enum {string} */
            tokenType: "Bearer";
            /**
             * Format: date-time
             * @description When the access token stops being accepted
             */
            expiresAt: string;
        };
        User: {
            /** Format: uuid */
            id: string;
            /** Format: email */
            email: string | null;
            displayName: string;
        };
        Error: {
            error: {
                /** @description Stable, machine-readable error code */
                code: string;
                /** @description Human-readable explanation */
                message: string;
                /** @description Present on validation errors: the offending fields */
                details?: unknown;
                /** @description Correlation id of the request, also in X-Request-Id */
                requestId?: string;
            };
        };
        DemoSession: {
            user: components["schemas"]["User"];
            /** @description Send it as `Authorization: Bearer <token>` */
            accessToken: string;
            /** @enum {string} */
            tokenType: "Bearer";
            /**
             * Format: date-time
             * @description When the access token stops being accepted
             */
            expiresAt: string;
            /** Format: date-time */
            sandboxExpiresAt: string;
        };
        Account: {
            /** Format: uuid */
            id: string;
            name: string;
            /** @description ISO 4217 code */
            currency: string;
            /** @description Derived from the ledger entries of the account; never stored */
            balance: string;
            /** Format: date-time */
            createdAt: string;
        };
        LedgerEntry: {
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            transferId: string;
            /** @description Signed: negative is a debit, positive is a credit */
            amount: string;
            /** @description ISO 4217 code */
            currency: string;
            /** Format: date-time */
            createdAt: string;
            counterparty: {
                /**
                 * Format: uuid
                 * @description Null when the other side is the system account
                 */
                accountId: string | null;
                /** @description Name of the other account */
                name: string;
                /** @description Who the other account belongs to. Null for the system account */
                ownerName: string | null;
                /** @enum {string} */
                kind: "USER" | "SYSTEM";
            };
        };
        Transfer: {
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            status: "POSTED";
            /** Format: date-time */
            createdAt: string;
            /** @description Always sums to zero: one debit and one credit */
            entries: {
                /** Format: uuid */
                accountId: string;
                /** @description Integer in minor units (cents), as a string: JSON numbers lose precision beyond 2^53 */
                amount: string;
                /** @description ISO 4217 code */
                currency: string;
            }[];
        };
        WebhookEvent: {
            /**
             * Format: uuid
             * @description The id the receiver deduplicates on
             */
            id: string;
            type: string;
            /** Format: uuid */
            transferId: string;
            /** @enum {string} */
            status: "PENDING" | "DELIVERED" | "FAILED";
            attempts: number;
            /**
             * Format: date-time
             * @description Null once the event is delivered or has failed for good
             */
            nextAttemptAt: string | null;
            lastError: string | null;
            /** Format: date-time */
            deliveredAt: string | null;
            /** Format: date-time */
            createdAt: string;
            /** @description What the built-in receiver recorded, if it accepted the event */
            receipt: {
                /** Format: date-time */
                receivedAt: string;
                /** @description The attempt number the receiver accepted */
                firstAttempt: number;
                /** @description Greater than 1 when the same event arrived again */
                deliveries: number;
            } | null;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;
