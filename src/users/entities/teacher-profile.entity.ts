import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { User } from "./users.entity.js";


@Entity('teacher_profiles')
export class TeacherProfile {
    @PrimaryGeneratedColumn('uuid')
    id: string;


    @Column({ name: 'full_name' })
    fullName: string;

    @Column({ type: 'varchar', nullable: true })
    nickname: string | null;


    @OneToOne(() => User, (u) => u.teacherProfile, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: Relation<User>;

}