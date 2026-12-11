import { Column, CreateDateColumn, Entity, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { StudentProfile } from "./student-profile.entity.js";
import type { Relation } from "typeorm";
import { TeacherProfile } from "./teacher-profile.entity.js";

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
    phone: string;

    @Column({ type: 'varchar', unique: true })
    email: string | null;

    @Column({ name: 'password_hash', select: false })
    passwordHash: string;

    @Column({ name: 'profile_picture', nullable: true })
    profilePicture: string;

    @Column({ type: 'enum', enum: UserRole, default: UserRole.STUDENT })
    role: UserRole;

    @Column({ name: 'is_active', type: 'bool', default: true })
    isActive: boolean;

    @OneToOne(() => StudentProfile, (p) => p.user)
    studentProfile?: Relation<StudentProfile>;

    @OneToOne(() => TeacherProfile, (p) => p.user)
    teacherProfile?: Relation<TeacherProfile>;
    
    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
    updatedAt: Date;

}