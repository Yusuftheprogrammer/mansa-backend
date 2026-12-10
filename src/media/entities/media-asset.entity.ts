import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('media_assets')
export class MediaAsset {
    @PrimaryGeneratedColumn('uuid') id: string;

    @Column({ name: 'storage_key' }) storageKey: string; // key in R2/S3, never a public URL
    @Column({ name: 'original_name' }) originalName: string;
    @Column({ name: 'mime_type' }) mimeType: string;

    @Column({ name: 'size_bytes', type: 'bigint' }) sizeBytes: string; // pg returns bigint as string
    @Column({ name: 'duration_seconds', type: 'int', nullable: true }) durationSeconds: number | null;

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date;
    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}