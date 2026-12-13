import request from "supertest";
import { app } from "../src/app";
import { syncDatabase } from "../src/models";

/** Crea las tablas limpias (SQLite en memoria) antes de cada archivo de test. */
export async function resetDb() {
  await syncDatabase({ force: true });
}

let counter = 0;

/** Registra un usuario nuevo y devuelve su token. */
export async function createUser(name = "Usuario Test") {
  counter += 1;
  const email = `user${counter}_${Date.now()}@test.com`;
  const res = await request(app).post("/api/auth/register").send({ name, email, password: "Password123" });
  return { token: res.body.token as string, user: res.body.user as { id: number; email: string; name: string }, email };
}

export const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

export async function createProject(token: string, name = "Proyecto Demo") {
  const res = await request(app).post("/api/projects").set(auth(token)).send({ name });
  return res.body as { id: number; name: string };
}
