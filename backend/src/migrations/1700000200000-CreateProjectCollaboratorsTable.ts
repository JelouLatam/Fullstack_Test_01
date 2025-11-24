import { MigrationInterface, QueryRunner, Table, ForeignKey } from "typeorm";

export class CreateProjectCollaboratorsTable1700000200000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "project_collaborators",
        columns: [
          {
            name: "projectId",
            type: "varchar",
            length: "36",
            isPrimary: true,
          },
          {
            name: "userId",
            type: "varchar",
            length: "36",
            isPrimary: true,
          },
          {
            name: "role",
            type: "enum",
            enum: ["owner", "collaborator"],
            default: "'collaborator'",
          },
          {
            name: "joinedAt",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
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
            columnNames: ["userId"],
            referencedTableName: "users",
            referencedColumnNames: ["id"],
            onDelete: "CASCADE",
          },
        ],
        indices: [
          {
            name: "IDX_PROJECT_COLLABORATOR_PROJECT",
            columnNames: ["projectId"],
          },
          {
            name: "IDX_PROJECT_COLLABORATOR_USER",
            columnNames: ["userId"],
          },
        ],
      }),
      true
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable("project_collaborators");
  }
}

