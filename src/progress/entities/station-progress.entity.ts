import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { User } from "../../users/entities/users.entity.js";
import { Station } from "../../lessons/entities/station.entity.js";
import type { Relation } from "typeorm";


@Entity('station_progress')
@Index(['studentId', 'stationId'], { unique: true })
export class StationProgress {
  @PrimaryGeneratedColumn('uuid') id: string;

  @Column({ name: 'student_id' }) studentId: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'student_id' })
  student: Relation<User>;

  @Column({ name: 'station_id' }) stationId: string;
  @ManyToOne(() => Station, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'station_id' })
  station: Relation<Station>;

  @Column({ default: false }) completed: boolean;
  @Column({ name: 'last_position_seconds', type: 'int', default: 0 }) lastPositionSeconds: number;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}