import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "./users.entity.js";
import type { Relation } from "typeorm";

@Entity('student_profiles')
export class StudentProfile {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @OneToOne(() => User, (u) => u.studentProfile, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: Relation<User>;

    @Column({ name: 'full_name' })
    fullName: string;

    @Column({ name: 'grade_level', nullable: true })
    gradeLevel: string;

    @Column({ name: 'parent_phone', nullable: true })
    parentPhone: string;

}