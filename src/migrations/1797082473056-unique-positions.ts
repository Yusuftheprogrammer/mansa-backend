import { MigrationInterface, QueryRunner } from "typeorm";

export class UniquePositions1797082473056 implements MigrationInterface {
    name = 'UniquePositions1797082473056'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_32b6b1d0cadd5aa36c68a7c13b"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_765d7de9ac3322c674bc92f376"`);
        await queryRunner.query(`ALTER TABLE "stations" ADD CONSTRAINT "UQ_stations_lesson_position" UNIQUE ("lesson_id", "position") DEFERRABLE INITIALLY IMMEDIATE`);
        await queryRunner.query(`ALTER TABLE "lessons" ADD CONSTRAINT "UQ_lessons_course_position" UNIQUE ("course_id", "position") DEFERRABLE INITIALLY IMMEDIATE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "lessons" DROP CONSTRAINT "UQ_lessons_course_position"`);
        await queryRunner.query(`ALTER TABLE "stations" DROP CONSTRAINT "UQ_stations_lesson_position"`);
        await queryRunner.query(`CREATE INDEX "IDX_765d7de9ac3322c674bc92f376" ON "lessons" USING btree ("course_id", "position") `);
        await queryRunner.query(`CREATE INDEX "IDX_32b6b1d0cadd5aa36c68a7c13b" ON "stations" USING btree ("lesson_id", "position") `);
    }

}
