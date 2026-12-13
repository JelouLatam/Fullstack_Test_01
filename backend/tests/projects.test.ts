import request from "supertest";
import { app } from "../src/app";
import { auth, createProject, createUser, resetDb } from "./helpers";

beforeAll(resetDb);

describe("Proyectos y colaboradores", () => {
  it("crear proyecto: el creador queda como dueño y miembro", async () => {
    const owner = await createUser("Dueña");
    const res = await request(app).post("/api/projects").set(auth(owner.token)).send({ name: "Mi proyecto", description: "Algo" });
    expect(res.status).toBe(201);
    expect(res.body.ownerId).toBe(owner.user.id);
    expect(res.body.isOwner).toBe(true);
    expect(res.body.members.map((m: { id: number }) => m.id)).toEqual([owner.user.id]);
  });

  it("exige autenticación y valida el nombre", async () => {
    expect((await request(app).get("/api/projects")).status).toBe(401);
    const u = await createUser();
    const res = await request(app).post("/api/projects").set(auth(u.token)).send({ name: "" });
    expect(res.status).toBe(400);
  });

  it("un usuario ajeno NO ve el proyecto (404) ni lo lista", async () => {
    const owner = await createUser();
    const stranger = await createUser();
    const project = await createProject(owner.token);

    expect((await request(app).get(`/api/projects/${project.id}`).set(auth(stranger.token))).status).toBe(404);
    const list = await request(app).get("/api/projects").set(auth(stranger.token));
    expect(list.body.data).toEqual([]);
    expect(list.body.pagination.total).toBe(0);
  });

  it("el dueño agrega un colaborador por email y este ya puede ver el proyecto", async () => {
    const owner = await createUser();
    const guest = await createUser();
    const project = await createProject(owner.token);

    const add = await request(app).post(`/api/projects/${project.id}/members`).set(auth(owner.token)).send({ email: guest.email });
    expect(add.status).toBe(201);
    expect(add.body.members).toHaveLength(2);

    expect((await request(app).get(`/api/projects/${project.id}`).set(auth(guest.token))).status).toBe(200);
  });

  it("no permite agregar dos veces ni emails inexistentes", async () => {
    const owner = await createUser();
    const guest = await createUser();
    const project = await createProject(owner.token);
    const url = `/api/projects/${project.id}/members`;

    await request(app).post(url).set(auth(owner.token)).send({ email: guest.email });
    expect((await request(app).post(url).set(auth(owner.token)).send({ email: guest.email })).status).toBe(409);
    expect((await request(app).post(url).set(auth(owner.token)).send({ email: "nadie@nada.com" })).status).toBe(404);
  });

  it("un miembro NO puede editar, borrar el proyecto ni agregar gente (403)", async () => {
    const owner = await createUser();
    const member = await createUser();
    const third = await createUser();
    const project = await createProject(owner.token);
    await request(app).post(`/api/projects/${project.id}/members`).set(auth(owner.token)).send({ email: member.email });

    expect((await request(app).patch(`/api/projects/${project.id}`).set(auth(member.token)).send({ name: "Hack" })).status).toBe(403);
    expect((await request(app).delete(`/api/projects/${project.id}`).set(auth(member.token))).status).toBe(403);
    expect((await request(app).post(`/api/projects/${project.id}/members`).set(auth(member.token)).send({ email: third.email })).status).toBe(403);
  });

  it("el dueño edita y borra; el proyecto desaparece", async () => {
    const owner = await createUser();
    const project = await createProject(owner.token);
    const upd = await request(app).patch(`/api/projects/${project.id}`).set(auth(owner.token)).send({ name: "Nuevo nombre" });
    expect(upd.status).toBe(200);
    expect(upd.body.name).toBe("Nuevo nombre");

    expect((await request(app).delete(`/api/projects/${project.id}`).set(auth(owner.token))).status).toBe(204);
    expect((await request(app).get(`/api/projects/${project.id}`).set(auth(owner.token))).status).toBe(404);
  });

  it("el dueño no puede ser retirado; un miembro puede salirse solo él", async () => {
    const owner = await createUser();
    const member = await createUser();
    const other = await createUser();
    const project = await createProject(owner.token);
    for (const u of [member, other]) {
      await request(app).post(`/api/projects/${project.id}/members`).set(auth(owner.token)).send({ email: u.email });
    }

    expect((await request(app).delete(`/api/projects/${project.id}/members/${owner.user.id}`).set(auth(owner.token))).status).toBe(400);
    expect((await request(app).delete(`/api/projects/${project.id}/members/${other.user.id}`).set(auth(member.token))).status).toBe(403);
    expect((await request(app).delete(`/api/projects/${project.id}/members/${member.user.id}`).set(auth(member.token))).status).toBe(204);
    expect((await request(app).get(`/api/projects/${project.id}`).set(auth(member.token))).status).toBe(404);
  });

  it("rechaza ids no numéricos con 400", async () => {
    const u = await createUser();
    expect((await request(app).get("/api/projects/abc").set(auth(u.token))).status).toBe(400);
  });

  it("lista con búsqueda por nombre y paginación (solo mis proyectos)", async () => {
    const me = await createUser();
    const other = await createUser();
    for (const name of ["Alfa web", "Beta móvil", "Gamma web", "Delta 100%"]) await createProject(me.token, name);
    await createProject(other.token, "Proyecto ajeno web");

    const all = await request(app).get("/api/projects?limit=3&page=2").set(auth(me.token));
    expect(all.body.data).toHaveLength(1);
    expect(all.body.pagination).toEqual({ page: 2, limit: 3, total: 4, totalPages: 2 });

    const web = await request(app).get("/api/projects?search=web").set(auth(me.token));
    expect(web.body.data.map((p: { name: string }) => p.name).sort()).toEqual(["Alfa web", "Gamma web"]);

    const percent = await request(app).get("/api/projects?search=%25").set(auth(me.token));
    expect(percent.body.data.map((p: { name: string }) => p.name)).toEqual(["Delta 100%"]);

    expect((await request(app).get("/api/projects?limit=999").set(auth(me.token))).status).toBe(400);
  });

  it("devuelve miembros y cantidad de tareas de cada proyecto en el listado", async () => {
    const owner = await createUser();
    const guest = await createUser();
    const project = await createProject(owner.token, "Con datos");
    await request(app).post(`/api/projects/${project.id}/members`).set(auth(owner.token)).send({ email: guest.email });
    await request(app).post(`/api/projects/${project.id}/tasks`).set(auth(owner.token)).send({ title: "Tarea uno" });
    await request(app).post(`/api/projects/${project.id}/tasks`).set(auth(owner.token)).send({ title: "Tarea dos" });

    const res = await request(app).get("/api/projects").set(auth(owner.token));
    expect(res.body.data[0]).toMatchObject({ name: "Con datos", taskCount: 2 });
    expect(res.body.data[0].members).toHaveLength(2);
  });
});
