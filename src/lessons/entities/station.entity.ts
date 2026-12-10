import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Lesson } from "./lesson.entity.js";
import { MediaAsset } from "../../media/entities/media-asset.entity.js";
import type { Relation } from "typeorm";

export enum StationType { VIDEO = 'video', FILE = 'file' }

@Entity('stations')
@Index(['lessonId', 'position'])
export class Station {
  @PrimaryGeneratedColumn('uuid') id: string;

  @Column({ name: 'lesson_id' }) lessonId: string;
  @ManyToOne(() => Lesson, (l) => l.stations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lesson_id' })
  lesson: Relation<Lesson>;

  @Column() title: string;
  @Column({ type: 'enum', enum: StationType }) type: StationType;
  @Column({ type: 'int' }) position: number;

  @Column({ name: 'media_asset_id', type: 'uuid', nullable: true }) mediaAssetId: string | null;
  @ManyToOne(() => MediaAsset, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'media_asset_id' })
  mediaAsset: MediaAsset | null;
}