import request from "supertest";
import { app } from "../src/app";
import { sequelize } from "../src/config/database";

afterAll(async () => {
  await sequelize.close();
});

describe("GET /api/health", () => {
  it("responde 200 y confirma que la base de datos está conectada", async () => {
    const res = await request(app).get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.database).toBe("connected");
    expect(typeof res.body.uptime).toBe("number");
  });
});

describe("rutas inexistentes", () => {
  it("responde 404 con el formato de error { message }", async () => {
    const res = await request(app).get("/api/no-existe");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ message: "Ruta no encontrada" });
  });

  it("responde 400 si el JSON del cuerpo está mal formado", async () => {
    const res = await request(app)
      .post("/api/health")
      .set("Content-Type", "application/json")
      .send("{ esto no es json");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ message: "JSON inválido" });
  });
});

describe("CORS", () => {
  it("permite el origen del frontend", async () => {
    const res = await request(app).get("/api/health").set("Origin", "http://localhost:5173");

    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });

  it("no autoriza un origen desconocido", async () => {
    const res = await request(app).get("/api/health").set("Origin", "http://sitio-malicioso.com");

    expect(res.headers["access-control-allow-origin"]).not.toBe("http://sitio-malicioso.com");
  });
});
