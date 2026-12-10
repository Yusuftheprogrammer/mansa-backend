import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Assessment } from "./assessment.entity.js";
import type { Relation } from "typeorm";


@Entity('questions')
export class Question {
    @PrimaryGeneratedColumn('uuid') id: string;

    @Column({ name: 'assessment_id' }) assessmentId: string;
    @ManyToOne(() => Assessment, (a) => a.questions, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'assessment_id' })
    assessment: Relation<Assessment>;

    @Column({ type: 'text' }) text: string;
    @Column({ type: 'text', nullable: true }) explanation: string | null; // shown after submit
    @Column({ type: 'int', default: 1 }) points: number;
    @Column({ type: 'int' }) position: number;

    @OneToMany(() => QuestionOption, (o) => o.question) options: QuestionOption[];
}

@Entity('question_options')
export class QuestionOption {
    @PrimaryGeneratedColumn('uuid') id: string;

    @Column({ name: 'question_id' }) questionId: string;
    @ManyToOne(() => Question, (q) => q.options, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'question_id' })
    question: Relation<Question>;

    @Column({ type: 'text' }) text: string;
    @Column({ name: 'is_correct', default: false }) isCorrect: boolean; // never send this to students before submit
}