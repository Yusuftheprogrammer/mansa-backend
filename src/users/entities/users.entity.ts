import { Column, CreateDateColumn, Entity, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { StudentProfile } from "./student-profile.entity.js";
import type { Relation } from "typeorm";

export enum UserRole {
    STUDENT = "STUDENT",
    TEACHER = "TEACHER",
    ADMIN = "ADMIN",
    PARENT = "PARENT"
};


@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true })
    phone: string; // store normalized: +201XXXXXXXXX

    @Column({ type: 'varchar', unique: true, nullable: true })
    email: string | null;

    @Column({ name: 'password_hash' })
    passwordHash: string;

    @Column({ type: 'enum', enum: UserRole, default: UserRole.STUDENT })
    role: UserRole;

    @Column({ name: 'is_active', type: 'bool', default: false })
    isActive: boolean;

    @OneToOne(() => StudentProfile, (p) => p.user)
    studentProfile?: Relation<StudentProfile>;

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
    updatedAt: Date;

}