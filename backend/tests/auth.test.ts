import request from "supertest";
import { app } from "../src/app";
import { User } from "../src/models";
import { auth, createUser, resetDb } from "./helpers";

beforeAll(resetDb);

describe("Auth", () => {
  const valid = { name: "Ana Pérez", email: "ana@test.com", password: "Password123" };

  it("registra un usuario y devuelve token sin exponer la contraseña", async () => {
    const res = await request(app).post("/api/auth/register").send(valid);
    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ id: expect.any(Number), name: "Ana Pérez", email: "ana@test.com" });
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);
  });

  it("guarda la contraseña hasheada, nunca en texto plano", async () => {
    const user = await User.findOne({ where: { email: valid.email } });
    expect(user!.passwordHash).not.toBe(valid.password);
    expect(user!.passwordHash).toMatch(/^\$2[aby]\$/);
  });

  it("rechaza email duplicado con 409 (sin importar mayúsculas)", async () => {
    const res = await request(app).post("/api/auth/register").send({ ...valid, email: "ANA@test.com" });
    expect(res.status).toBe(409);
  });

  it("valida el registro: email, contraseña débil y nombre", async () => {
    const res = await request(app).post("/api/auth/register").send({ name: "A", email: "no-es-email", password: "123" });
    expect(res.status).toBe(400);
    const fields = res.body.errors.map((e: { field: string }) => e.field);
    expect(fields).toEqual(expect.arrayContaining(["name", "email", "password"]));
  });

  it("login correcto devuelve token", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: valid.email, password: valid.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it("login con datos incorrectos da el MISMO mensaje (no revela si el email existe)", async () => {
    const badPass = await request(app).post("/api/auth/login").send({ email: valid.email, password: "Otra12345" });
    const noUser = await request(app).post("/api/auth/login").send({ email: "nadie@test.com", password: "Otra12345" });
    expect(badPass.status).toBe(401);
    expect(noUser.status).toBe(401);
    expect(badPass.body.message).toBe(noUser.body.message);
  });

  it("/auth/me exige token y devuelve el usuario", async () => {
    expect((await request(app).get("/api/auth/me")).status).toBe(401);
    expect((await request(app).get("/api/auth/me").set(auth("token.falso.xyz"))).status).toBe(401);

    const { token, user } = await createUser();
    const res = await request(app).get("/api/auth/me").set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe(user.id);
  });
});
