import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from "typeorm";

export class AddCreatedByIdToTasks1700000400000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      "tasks",
      new TableColumn({
        name: "createdById",
        type: "varchar",
        length: "36",
        isNullable: false,
      })
    );

    await queryRunner.query(
      "CREATE INDEX `IDX_TASK_CREATED_BY` ON `tasks` (`createdById`)"
    );

    await queryRunner.createForeignKey(
      "tasks",
      new TableForeignKey({
        columnNames: ["createdById"],
        referencedTableName: "users",
        referencedColumnNames: ["id"],
        onDelete: "CASCADE",
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("tasks");
    if (table) {
      const foreignKey = table.foreignKeys.find(
        (fk) => fk.columnNames.indexOf("createdById") !== -1
      );
      if (foreignKey) {
        await queryRunner.dropForeignKey("tasks", foreignKey);
      }
    }
    await queryRunner.query("DROP INDEX `IDX_TASK_CREATED_BY` ON `tasks`");
    await queryRunner.dropColumn("tasks", "createdById");
  }
}
