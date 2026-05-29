import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from "typeorm";

export class CreatePasswordResetTokensTable1735690000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("password_reset_tokens");

    if (!table) {
      await queryRunner.createTable(
        new Table({
          name: "password_reset_tokens",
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
              name: "token",
              type: "varchar",
              length: "255",
              isUnique: true,
            },
            {
              name: "userId",
              type: "varchar",
              length: "36",
            },
            {
              name: "isUsed",
              type: "boolean",
              default: false,
            },
            {
              name: "expiresAt",
              type: "timestamp",
            },
            {
              name: "createdAt",
              type: "timestamp",
              default: "CURRENT_TIMESTAMP",
            },
          ],
          indices: [
            {
              name: "IDX_RESET_TOKEN",
              columnNames: ["token"],
            },
            {
              name: "IDX_RESET_TOKEN_USER",
              columnNames: ["userId"],
            },
          ],
        }),
        true
      );
    }

    const existingTable = await queryRunner.getTable("password_reset_tokens");
    if (existingTable) {
      const foreignKey = existingTable.foreignKeys.find(
        (fk) => fk.columnNames.indexOf("userId") !== -1
      );

      if (!foreignKey) {
        await queryRunner.createForeignKey(
          "password_reset_tokens",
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

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("password_reset_tokens");
    if (table) {
      const foreignKey = table.foreignKeys.find(
        (fk) => fk.columnNames.indexOf("userId") !== -1
      );
      if (foreignKey) {
        await queryRunner.dropForeignKey("password_reset_tokens", foreignKey);
      }
    }
    await queryRunner.dropTable("password_reset_tokens");
  }
}
