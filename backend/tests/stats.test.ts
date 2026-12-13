import request from "supertest";
import { app } from "../src/app";
import { auth, createProject, createUser, resetDb } from "./helpers";

beforeAll(resetDb);

describe("Estadísticas", () => {
  it("cuenta por estado/prioridad, vencidas, sin asignar y % de avance", async () => {
    const owner = await createUser();
    const project = await createProject(owner.token);
    const base = `/api/projects/${project.id}/tasks`;
    const create = (t: object) => request(app).post(base).set(auth(owner.token)).send(t);

    await create({ title: "Vencida", dueDate: "2020-01-01", priority: "alta" }); // vencida, pendiente
    await create({ title: "Hecha", status: "completada", dueDate: "2020-01-01" }); // completada NO cuenta como vencida
    await create({ title: "En curso", status: "en_progreso", assigneeId: owner.user.id });
    await create({ title: "Futura", dueDate: "2999-01-01" });

    const res = await request(app).get(`/api/projects/${project.id}/stats`).set(auth(owner.token));
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      total: 4,
      byStatus: { pendiente: 2, en_progreso: 1, completada: 1 },
      byPriority: { baja: 0, media: 3, alta: 1 },
      overdue: 1,
      unassigned: 3,
      completionRate: 25,
    });
  });

  it("un proyecto vacío devuelve ceros sin dividir por cero", async () => {
    const owner = await createUser();
    const project = await createProject(owner.token);
    const res = await request(app).get(`/api/projects/${project.id}/stats`).set(auth(owner.token));
    expect(res.body.total).toBe(0);
    expect(res.body.completionRate).toBe(0);
  });

  it("no deja ver estadísticas de proyectos ajenos", async () => {
    const owner = await createUser();
    const stranger = await createUser();
    const project = await createProject(owner.token);
    expect((await request(app).get(`/api/projects/${project.id}/stats`).set(auth(stranger.token))).status).toBe(404);
  });

  it("el dashboard resume todos los proyectos del usuario y sus tareas asignadas", async () => {
    const owner = await createUser();
    const p1 = await createProject(owner.token, "P1");
    const p2 = await createProject(owner.token, "P2");
    await request(app).post(`/api/projects/${p1.id}/tasks`).set(auth(owner.token)).send({ title: "T1", assigneeId: owner.user.id });
    await request(app).post(`/api/projects/${p2.id}/tasks`).set(auth(owner.token)).send({ title: "T2", status: "completada" });

    const res = await request(app).get("/api/projects/dashboard").set(auth(owner.token));
    expect(res.status).toBe(200);
    expect(res.body.projects).toEqual({ total: 2, owned: 2 });
    expect(res.body.tasks.total).toBe(2);
    expect(res.body.assignedToMe.total).toBe(1);
  });

  it("dashboard sin proyectos devuelve ceros", async () => {
    const u = await createUser();
    const res = await request(app).get("/api/projects/dashboard").set(auth(u.token));
    expect(res.body.projects.total).toBe(0);
    expect(res.body.tasks.total).toBe(0);
  });
});
