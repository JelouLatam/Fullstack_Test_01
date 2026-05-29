import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableColumn,
} from "typeorm";

export class CreateAIContentsTable1736202808000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("ai_contents");

    if (!table) {
      await queryRunner.createTable(
        new Table({
          name: "ai_contents",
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
              name: "content",
              type: "text",
              isNullable: true,
            },
            {
              name: "used",
              type: "boolean",
              default: false,
            },
            {
              name: "feedback",
              type: "text",
              isNullable: true,
            },
            {
              name: "createdAt",
              type: "timestamp",
              default: "CURRENT_TIMESTAMP",
            },
            {
              name: "projectId",
              type: "varchar",
              length: "36",
              isNullable: true,
            },
            {
              name: "userId",
              type: "varchar",
              length: "36",
            },
          ],
          indices: [
            {
              name: "IDX_AI_CONTENT_PROJECT",
              columnNames: ["projectId"],
            },
            {
              name: "IDX_AI_CONTENT_USER",
              columnNames: ["userId"],
            },
          ],
        }),
        true
      );

      const existingTable = await queryRunner.getTable("ai_contents");
      if (existingTable) {
        const projectFK = existingTable.foreignKeys.find(
          (fk) => fk.columnNames.indexOf("projectId") !== -1
        );
        if (!projectFK) {
          await queryRunner.createForeignKey(
            "ai_contents",
            new TableForeignKey({
              columnNames: ["projectId"],
              referencedColumnNames: ["id"],
              referencedTableName: "projects",
              onDelete: "SET NULL",
            })
          );
        }

        const userFK = existingTable.foreignKeys.find(
          (fk) => fk.columnNames.indexOf("userId") !== -1
        );
        if (!userFK) {
          await queryRunner.createForeignKey(
            "ai_contents",
            new TableForeignKey({
              columnNames: ["userId"],
              referencedColumnNames: ["id"],
              referencedTableName: "users",
              onDelete: "CASCADE",
            })
          );
        }
      }
    }

    const usersTable = await queryRunner.getTable("users");
    if (usersTable && !usersTable.findColumnByName("aiUsageCount")) {
      await queryRunner.addColumn(
        "users",
        new TableColumn({
          name: "aiUsageCount",
          type: "int",
          default: 0,
        })
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("ai_contents");
    if (table) {
      const foreignKeys = table.foreignKeys;
      for (const fk of foreignKeys) {
        await queryRunner.dropForeignKey("ai_contents", fk);
      }
      await queryRunner.dropTable("ai_contents");
    }

    const usersTable = await queryRunner.getTable("users");
    if (usersTable && usersTable.findColumnByName("aiUsageCount")) {
      await queryRunner.dropColumn("users", "aiUsageCount");
    }
  }
}
