// Se ejecuta antes de cada archivo de test. Jest ya pone NODE_ENV=test,
// lo dejamos explícito para que database.ts use SQLite en memoria.
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "secreto-solo-para-tests-1234567890";
process.env.AUTH_RATE_LIMIT_MAX = "1000"; // no estorbar a los tests
