import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Assessment } from "./assessment.entity.js";
import { User } from "../../users/entities/users.entity.js";
import { Question, QuestionOption } from "./question.entity.js";
import type { Relation } from "typeorm";


export enum AttemptStatus { IN_PROGRESS = 'in_progress', SUBMITTED = 'submitted' }

@Entity('attempts')
@Index(['assessmentId', 'studentId'])
export class Attempt {
  @PrimaryGeneratedColumn('uuid') id: string;

  @Column({ name: 'assessment_id' }) assessmentId: string;
  @ManyToOne(() => Assessment, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'assessment_id' })
  assessment: Relation<Assessment>;

  @Column({ name: 'student_id' }) studentId: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'student_id' })
  student: User;

  @Column({ type: 'enum', enum: AttemptStatus, default: AttemptStatus.IN_PROGRESS }) status: AttemptStatus;
  @Column({ type: 'int', nullable: true }) score: number | null;
  @CreateDateColumn({ name: 'started_at', type: 'timestamptz' }) startedAt: Date;
  @Column({ name: 'submitted_at', type: 'timestamptz', nullable: true }) submittedAt: Date | null;
}

@Entity('attempt_answers')
@Index(['attemptId', 'questionId'], { unique: true })
export class AttemptAnswer {
  @PrimaryGeneratedColumn('uuid') id: string;

  @Column({ name: 'attempt_id' }) attemptId: string;
  @ManyToOne(() => Attempt, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'attempt_id' })
  attempt: Relation<Attempt>;

  @Column({ name: 'question_id' }) questionId: string;
  @ManyToOne(() => Question, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'question_id' })
  question: Question;

  @Column({ name: 'selected_option_id', type: 'uuid', nullable: true }) selectedOptionId: string | null;
  @ManyToOne(() => QuestionOption, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'selected_option_id' })
  selectedOption: QuestionOption | null;

  @Column({ name: 'is_correct', type: 'boolean', nullable: true }) isCorrect: boolean | null;
}