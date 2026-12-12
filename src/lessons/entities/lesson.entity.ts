import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Unique } from "typeorm";
import { Course } from "../../courses/entities/course.entity.js";
import { Station } from "./station.entity.js";
import type { Relation } from "typeorm";

@Entity('lessons')
@Unique('UQ_lessons_course_position', ['courseId', 'position'], {
  deferrable: 'INITIALLY IMMEDIATE'
})
export class Lesson {
  @PrimaryGeneratedColumn('uuid') id: string;

  @Column({ name: 'course_id' }) courseId: string;
  @ManyToOne(() => Course, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'course_id' })
  course: Relation<Course>;

  @Column() title: string;
  @Column({ type: 'text', nullable: true }) description: string | null;
  @Column({ type: 'int' }) position: number;
  @Column({ name: 'is_published', default: false }) isPublished: boolean;

  @OneToMany(() => Station, (s) => s.lesson) stations: Station[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date;
}