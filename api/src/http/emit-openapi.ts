// Prints the OpenAPI document generated from the route declarations, so the web app can
// generate its typed client without a running API. Nothing here opens a connection: the
// values below only satisfy the configuration check and are never used.
process.env.DATABASE_URL ??= "postgresql://unused:unused@localhost:5432/unused";
process.env.WEBHOOK_SIGNING_SECRET ??= "unused-placeholder-for-document-generation";
process.env.JWT_SECRET ??= "unused-placeholder-for-document-generation";
process.env.NODE_ENV ??= "test";

const { createApi } = await import("../app.js");

process.stdout.write(`${JSON.stringify(createApi().document, null, 2)}\n`);
process.exit(0);
export {};
