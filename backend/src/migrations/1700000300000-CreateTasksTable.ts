import { MigrationInterface, QueryRunner, Table, ForeignKey } from "typeorm";

export class CreateTasksTable1700000300000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "tasks",
        columns: [
          {
            name: "id",
            type: "varchar",
            length: "36",
            isPrimary: true,
            generationStrategy: "uuid",
            default: "(UUID())",
          },
          {
            name: "title",
            type: "varchar",
            length: "255",
          },
          {
            name: "description",
            type: "text",
            isNullable: true,
          },
          {
            name: "status",
            type: "enum",
            enum: ["pendiente", "en_progreso", "completada"],
            default: "'pendiente'",
          },
          {
            name: "priority",
            type: "enum",
            enum: ["baja", "media", "alta"],
            default: "'media'",
          },
          {
            name: "projectId",
            type: "varchar",
            length: "36",
          },
          {
            name: "assignedToId",
            type: "varchar",
            length: "36",
            isNullable: true,
          },
          {
            name: "dueDate",
            type: "date",
            isNullable: true,
          },
          {
            name: "createdAt",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
          },
          {
            name: "updatedAt",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
            onUpdate: "CURRENT_TIMESTAMP",
          },
        ],
        indices: [
          {
            name: "IDX_TASK_PROJECT",
            columnNames: ["projectId"],
          },
          {
            name: "IDX_TASK_ASSIGNED_TO",
            columnNames: ["assignedToId"],
          },
          {
            name: "IDX_TASK_STATUS",
            columnNames: ["status"],
          },
          {
            name: "IDX_TASK_PRIORITY",
            columnNames: ["priority"],
          },
        ],
        foreignKeys: [
          {
            columnNames: ["projectId"],
            referencedTableName: "projects",
            referencedColumnNames: ["id"],
            onDelete: "CASCADE",
          },
          {
            columnNames: ["assignedToId"],
            referencedTableName: "users",
            referencedColumnNames: ["id"],
            onDelete: "SET NULL",
          },
        ],
      }),
      true
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable("tasks");
  }
}

