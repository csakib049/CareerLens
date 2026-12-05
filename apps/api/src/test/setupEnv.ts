// Keep tests independent of a developer's local .env file and of any real database.
// The config module validates DATABASE_URL at import time, so it must exist before tests load.
process.env.DATABASE_URL ??= "postgres://careerlens:careerlens@localhost:5432/careerlens_test";
process.env.NODE_ENV ??= "test";
