import { Module } from '@nestjs/common';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/users.entity.js';
import { StudentProfile } from './entities/student-profile.entity.js';
import { TeacherProfile } from './entities/teacher-profile.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([User, StudentProfile, TeacherProfile])],
  controllers: [UsersController],
  providers: [UsersService]
})
export class UsersModule {}
