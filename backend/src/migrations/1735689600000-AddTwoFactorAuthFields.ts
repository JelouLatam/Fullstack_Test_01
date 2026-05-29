import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddTwoFactorAuthFields1735689600000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("users");
    if (!table) {
      throw new Error("Table 'users' not found");
    }

    const twoFactorEnabledColumn = table.findColumnByName("twoFactorEnabled");
    if (!twoFactorEnabledColumn) {
      await queryRunner.addColumn(
        "users",
        new TableColumn({
          name: "twoFactorEnabled",
          type: "boolean",
          default: true,
        })
      );
    }

    const verificationCodeColumn = table.findColumnByName("verificationCode");
    if (!verificationCodeColumn) {
      await queryRunner.addColumn(
        "users",
        new TableColumn({
          name: "verificationCode",
          type: "varchar",
          length: "6",
          isNullable: true,
        })
      );
    }

    const verificationCodeExpiresAtColumn = table.findColumnByName(
      "verificationCodeExpiresAt"
    );
    if (!verificationCodeExpiresAtColumn) {
      await queryRunner.addColumn(
        "users",
        new TableColumn({
          name: "verificationCodeExpiresAt",
          type: "timestamp",
          isNullable: true,
        })
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn("users", "verificationCodeExpiresAt");
    await queryRunner.dropColumn("users", "verificationCode");
    await queryRunner.dropColumn("users", "twoFactorEnabled");
  }
}
