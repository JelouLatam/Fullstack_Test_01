/**
 * Datos de ejemplo para probar la aplicación rápido:  npm run seed
 * Es idempotente: si el usuario demo ya existe, no hace nada.
 * Credenciales:  demo@example.com / Demo1234   y   ana@example.com / Demo1234
 */
import bcrypt from "bcryptjs";
import { connectDatabase } from "./config/database";
import { Project, ProjectMember, Task, User, sequelize, syncDatabase } from "./models";
import type { TaskPriority, TaskStatus } from "./models/Task";

const PASSWORD = "Demo1234";

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

async function main() {
  await connectDatabase();
  await syncDatabase();

  if (await User.findOne({ where: { email: "demo@example.com" } })) {
    console.log("Los datos de ejemplo ya existen. Nada que hacer.");
    return;
  }

  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const demo = await User.create({ name: "Demo Usuario", email: "demo@example.com", passwordHash });
  const ana = await User.create({ name: "Ana Colaboradora", email: "ana@example.com", passwordHash });

  const project = await Project.create({ name: "Lanzamiento del sitio web", description: "Rediseño y publicación del sitio corporativo.", ownerId: demo.id });
  await ProjectMember.bulkCreate([
    { projectId: project.id, userId: demo.id },
    { projectId: project.id, userId: ana.id },
  ]);
  const second = await Project.create({ name: "App móvil", description: "Primera versión para iOS y Android.", ownerId: ana.id });
  await ProjectMember.bulkCreate([
    { projectId: second.id, userId: ana.id },
    { projectId: second.id, userId: demo.id },
  ]);

  const rows: [string, TaskStatus, TaskPriority, number | null, number | null][] = [
    ["Definir identidad visual", "completada", "alta", demo.id, -10],
    ["Diseñar la página de inicio", "completada", "media", ana.id, -5],
    ["Maquetar el formulario de contacto", "en_progreso", "media", ana.id, 3],
    ["Configurar el dominio y el hosting", "en_progreso", "alta", demo.id, 1],
    ["Escribir los textos de la página 'Nosotros'", "pendiente", "baja", null, 7],
    ["Optimizar imágenes", "pendiente", "media", ana.id, -2],
    ["Revisar accesibilidad", "pendiente", "alta", demo.id, 10],
    ["Configurar analítica", "pendiente", "baja", null, null],
    ["Pruebas en distintos navegadores", "pendiente", "media", demo.id, 12],
    ["Publicar en producción", "pendiente", "alta", demo.id, 15],
  ];
  await Task.bulkCreate(
    rows.map(([title, status, priority, assigneeId, due]) => ({
      projectId: project.id,
      title,
      status,
      priority,
      assigneeId,
      createdBy: demo.id,
      dueDate: due === null ? null : daysFromNow(due),
    })),
  );
  await Task.bulkCreate([
    { projectId: second.id, title: "Elegir framework móvil", status: "completada", priority: "alta", assigneeId: ana.id, createdBy: ana.id, dueDate: null },
    { projectId: second.id, title: "Prototipo de la pantalla de login", status: "en_progreso", priority: "media", assigneeId: demo.id, createdBy: ana.id, dueDate: daysFromNow(4) },
  ]);

  console.log("Datos de ejemplo creados.");
  console.log(`  demo@example.com / ${PASSWORD}   (dueño de "Lanzamiento del sitio web")`);
  console.log(`  ana@example.com  / ${PASSWORD}   (dueña de "App móvil")`);
}

main()
  .catch((error) => {
    console.error("No se pudo crear el seed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
