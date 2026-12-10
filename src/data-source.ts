import 'dotenv/config';
import { join } from 'node:path';
import { DataSource } from 'typeorm';

const dist = join(process.cwd(), 'dist');

export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [join(dist, '**/*.entity.js')],
  migrations: [join(dist, 'migrations/*.js')],
});