import { Check, Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Course } from "../../courses/entities/course.entity.js";
import { Lesson } from "../../lessons/entities/lesson.entity.js";
import { Question } from "./question.entity.js";
import type { Relation } from "typeorm";


export enum AssessmentType { QUIZ = 'quiz', EXAM = 'exam' }

@Entity('assessments')
@Index(['lessonId'], { unique: true, where: `"type" = 'quiz'` }) // max one quiz per lesson
@Check(`("type" = 'quiz' AND "lesson_id" IS NOT NULL) OR ("type" = 'exam' AND "lesson_id" IS NULL)`)
export class Assessment {
    @PrimaryGeneratedColumn('uuid') id: string;

    @Column({ type: 'enum', enum: AssessmentType }) type: AssessmentType;

    @Column({ name: 'course_id' }) courseId: string;
    @ManyToOne(() => Course, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'course_id' })
    course: Course;

    @Column({ name: 'lesson_id', type: 'uuid', nullable: true }) lessonId: string | null;
    @ManyToOne(() => Lesson, { onDelete: 'CASCADE', nullable: true })
    @JoinColumn({ name: 'lesson_id' })
    lesson: Relation<Lesson | null>;

    @Column() title: string;
    @Column({ name: 'time_limit_minutes', type: 'int', nullable: true }) timeLimitMinutes: number | null;
    @Column({ name: 'max_attempts', type: 'int', default: 1 }) maxAttempts: number;
    @Column({ name: 'starts_at', type: 'timestamptz', nullable: true }) startsAt: Date | null; // exam window
    @Column({ name: 'ends_at', type: 'timestamptz', nullable: true }) endsAt: Date | null;
    @Column({ name: 'is_published', default: false }) isPublished: boolean;

    @OneToMany(() => Question, (q) => q.assessment) questions: Question[];
}