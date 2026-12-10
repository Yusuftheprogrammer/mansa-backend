import { Column, CreateDateColumn, Entity, JoinColumn, ManyToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { User } from "../../users/entities/users.entity.js";
import type { Relation } from "typeorm";

@Entity('courses')
export class Course {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'teacher_id' })
    teacherId: string;

    @ManyToMany(() => User, { onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'teacher_id' })
    teacher: Relation<User>;

    @Column()
    title: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @Column({ name: 'price_piasters', type: 'int', default: 0 })
    pricePiasters: number; // money as integers

    @Column({ name: 'is_published', default: false })
    isPublished: boolean;

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
    updatedAt: Date;

}