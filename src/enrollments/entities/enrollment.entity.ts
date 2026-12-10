import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Course } from "../../courses/entities/course.entity.js";
import { User } from "../../users/entities/users.entity.js";
import type { Relation } from "typeorm";


export enum EnrollmentStatus {
    ACTIVE = 'active',
    EXPIRED = 'expired',
    REFUNDED = 'refunded',
}

@Entity('enrollments')
@Index(['studentId', 'courseId'], { unique: true })
export class Enrollment {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'student_id' })
    studentId: string;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'student_id' })
    student: Relation<User>;

    @Column({ name: 'course_id' })
    courseId: string;

    @ManyToOne(() => Course, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'course_id' })
    course: Course;

    @Column({ type: 'enum', enum: EnrollmentStatus, default: EnrollmentStatus.ACTIVE })
    status: EnrollmentStatus;

    @CreateDateColumn({ name: 'enrolled_at', type: 'timestamptz' })
    enrolledAt: Date;
}