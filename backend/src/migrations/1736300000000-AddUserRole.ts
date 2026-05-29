import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddUserRole1736300000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("users");

    if (table && !table.findColumnByName("role")) {
      await queryRunner.addColumn(
        "users",
        new TableColumn({
          name: "role",
          type: "enum",
          enum: ["SUPERADMIN", "ADMIN", "USER"],
          default: "'USER'",
        })
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("users");

    if (table && table.findColumnByName("role")) {
      await queryRunner.dropColumn("users", "role");
    }
  }
}

