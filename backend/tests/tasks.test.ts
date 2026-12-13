import request from "supertest";
import { app } from "../src/app";
import { auth, createProject, createUser, resetDb } from "./helpers";

beforeAll(resetDb);

async function setup() {
  const owner = await createUser("Dueña");
  const member = await createUser("Miembro");
  const outsider = await createUser("Ajeno");
  const project = await createProject(owner.token);
  await request(app).post(`/api/projects/${project.id}/members`).set(auth(owner.token)).send({ email: member.email });
  const base = `/api/projects/${project.id}/tasks`;
  return { owner, member, outsider, project, base };
}

describe("Tareas", () => {
  it("crea una tarea con valores por defecto y la devuelve con su creador", async () => {
    const { owner, base } = await setup();
    const res = await request(app).post(base).set(auth(owner.token)).send({ title: "Diseñar login" });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ title: "Diseñar login", status: "pendiente", priority: "media", assignee: null });
    expect(res.body.createdBy.id).toBe(owner.user.id);
  });

  it("valida título, enums y fechas", async () => {
    const { owner, base } = await setup();
    const res = await request(app).post(base).set(auth(owner.token)).send({ title: "x", status: "listo", priority: "urgente", dueDate: "2026-02-30" });
    expect(res.status).toBe(400);
    const fields = res.body.errors.map((e: { field: string }) => e.field);
    expect(fields).toEqual(expect.arrayContaining(["title", "status", "priority", "dueDate"]));
  });

  it("solo se puede asignar a un miembro del proyecto", async () => {
    const { owner, member, outsider, base } = await setup();
    const ok = await request(app).post(base).set(auth(owner.token)).send({ title: "Tarea A", assigneeId: member.user.id });
    expect(ok.status).toBe(201);
    expect(ok.body.assignee.id).toBe(member.user.id);

    const bad = await request(app).post(base).set(auth(owner.token)).send({ title: "Tarea B", assigneeId: outsider.user.id });
    expect(bad.status).toBe(400);
  });

  it("un ajeno no puede ver, crear ni modificar tareas (404)", async () => {
    const { owner, outsider, base } = await setup();
    const task = await request(app).post(base).set(auth(owner.token)).send({ title: "Privada" });
    expect((await request(app).get(base).set(auth(outsider.token))).status).toBe(404);
    expect((await request(app).post(base).set(auth(outsider.token)).send({ title: "Intruso" })).status).toBe(404);
    expect((await request(app).patch(`${base}/${task.body.id}`).set(auth(outsider.token)).send({ title: "Hack" })).status).toBe(404);
  });

  it("cualquier miembro actualiza el estado; no se puede modificar una tarea de otro proyecto", async () => {
    const { owner, member, base } = await setup();
    const task = await request(app).post(base).set(auth(owner.token)).send({ title: "Mover" });
    const upd = await request(app).patch(`${base}/${task.body.id}`).set(auth(member.token)).send({ status: "en_progreso" });
    expect(upd.status).toBe(200);
    expect(upd.body.status).toBe("en_progreso");

    const other = await createProject(owner.token, "Otro");
    const cross = await request(app).patch(`/api/projects/${other.id}/tasks/${task.body.id}`).set(auth(owner.token)).send({ status: "completada" });
    expect(cross.status).toBe(404);
  });

  it("eliminar: el dueño o el creador sí; otro miembro no (403)", async () => {
    const { owner, member, base } = await setup();
    const byOwner = await request(app).post(base).set(auth(owner.token)).send({ title: "De la dueña" });
    const byMember = await request(app).post(base).set(auth(member.token)).send({ title: "Del miembro" });

    expect((await request(app).delete(`${base}/${byOwner.body.id}`).set(auth(member.token))).status).toBe(403);
    expect((await request(app).delete(`${base}/${byMember.body.id}`).set(auth(member.token))).status).toBe(204);
    expect((await request(app).delete(`${base}/${byMember.body.id}`).set(auth(owner.token))).status).toBe(404);
    expect((await request(app).delete(`${base}/${byOwner.body.id}`).set(auth(owner.token))).status).toBe(204);
  });

  it("al retirar a un miembro sus tareas quedan sin asignar", async () => {
    const { owner, member, project, base } = await setup();
    const task = await request(app).post(base).set(auth(owner.token)).send({ title: "Asignada", assigneeId: member.user.id });
    await request(app).delete(`/api/projects/${project.id}/members/${member.user.id}`).set(auth(owner.token));
    const res = await request(app).get(`${base}/${task.body.id}`).set(auth(owner.token));
    expect(res.body.assignee).toBeNull();
  });

  describe("listado con filtros, orden y paginación", () => {
    let ctx: Awaited<ReturnType<typeof setup>>;
    beforeAll(async () => {
      ctx = await setup();
      const seed = [
        { title: "Alfa", priority: "alta", status: "pendiente", dueDate: "2026-01-10" },
        { title: "Beta", priority: "baja", status: "en_progreso", dueDate: "2026-03-01" },
        { title: "Gamma 100%", priority: "media", status: "completada", assigneeId: ctx.member.user.id },
        { title: "Delta", priority: "alta", status: "pendiente" },
        { title: "Épsilon", priority: "baja", status: "pendiente" },
      ];
      for (const t of seed) await request(app).post(ctx.base).set(auth(ctx.owner.token)).send(t);
    });
    const get = (q: string) => request(app).get(`${ctx.base}?${q}`).set(auth(ctx.owner.token));

    it("filtra por estado, prioridad y responsable", async () => {
      expect((await get("status=pendiente")).body.pagination.total).toBe(3);
      expect((await get("priority=alta")).body.pagination.total).toBe(2);
      expect((await get(`assigneeId=${ctx.member.user.id}`)).body.data.map((t: { title: string }) => t.title)).toEqual(["Gamma 100%"]);
      expect((await get("assigneeId=none")).body.pagination.total).toBe(4);
    });

    it("busca por texto y trata % como carácter literal", async () => {
      expect((await get("search=alf")).body.data).toHaveLength(1);
      expect((await get("search=100%25")).body.data).toHaveLength(1);
      expect((await get("search=%25")).body.data).toHaveLength(1); // solo "Gamma 100%", no todo
    });

    it("ordena por prioridad de forma lógica (baja < media < alta)", async () => {
      const asc = (await get("sortBy=priority&order=asc")).body.data.map((t: { priority: string }) => t.priority);
      expect(asc[0]).toBe("baja");
      expect(asc[asc.length - 1]).toBe("alta");
    });

    it("pagina y devuelve metadatos", async () => {
      const res = await get("limit=2&page=3&sortBy=title&order=asc");
      expect(res.body.data).toHaveLength(1);
      expect(res.body.pagination).toEqual({ page: 3, limit: 2, total: 5, totalPages: 3 });
    });

    it("rechaza parámetros inválidos (sortBy fuera de la lista, limit enorme)", async () => {
      expect((await get("sortBy=password")).status).toBe(400);
      expect((await get("limit=1000")).status).toBe(400);
      expect((await get("status=otro")).status).toBe(400);
    });
  });
});
