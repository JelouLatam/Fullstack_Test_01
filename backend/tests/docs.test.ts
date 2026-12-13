import request from "supertest";
import { app } from "../src/app";

describe("Documentación y seguridad básica", () => {
  it("sirve la especificación OpenAPI con las rutas principales", async () => {
    const res = await request(app).get("/api/docs/openapi.json");
    expect(res.status).toBe(200);
    expect(Object.keys(res.body.paths)).toEqual(
      expect.arrayContaining(["/auth/login", "/projects", "/projects/{projectId}/tasks"]),
    );
  });

  it("sirve la interfaz Swagger UI", async () => {
    const res = await request(app).get("/api/docs/");
    expect(res.status).toBe(200);
    expect(res.text).toContain("swagger-ui");
  });

  it("la API usa helmet (cabeceras de seguridad) y no anuncia Express", async () => {
    const res = await request(app).get("/api/health");
    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });
});
