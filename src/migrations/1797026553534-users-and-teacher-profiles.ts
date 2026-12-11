import { MigrationInterface, QueryRunner } from "typeorm";

export class UsersAndTeacherProfiles1797026553534 implements MigrationInterface {
    name = 'UsersAndTeacherProfiles1797026553534'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "is_active" SET DEFAULT true`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "is_active" SET DEFAULT false`);
    }

}
