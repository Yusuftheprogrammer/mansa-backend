import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser, Public, Roles } from '../auth/decorators/auth.decorator.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { type CreateCourseDto, createCourseSchema, type ListCoursesDto, listCoursesSchema, type UpdateCourseDto, updateCourseSchema } from './schemas/course.schema.js';
import { CoursesService } from './courses.service.js';
import { UserRole } from '../users/entities/users.entity.js';
import { type AuthUser } from '../auth/typs/auth.type.js';

@Controller('courses')
export class CoursesController {

    constructor(private readonly coursesService: CoursesService) { }

    @Public()
    @Get()
    list(@Query(new ZodValidationPipe(listCoursesSchema)) q: ListCoursesDto) {
        return this.coursesService.list(q, { onlyPublished: true })
    }

    @Roles(UserRole.TEACHER)
    @Get('mine')
    mine(@CurrentUser() user: AuthUser, @Query(new ZodValidationPipe(listCoursesSchema)) q: ListCoursesDto) {
        return this.coursesService.list(q, { onlyPublished: false, teacherId: user.id });
    }

    @Roles(UserRole.TEACHER, UserRole.ADMIN)
    @Get('mine/:id')
    mineOne(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
        return this.coursesService.getManaged(id, user); // drafts visible to the owner
    }

    @Public()
    @Get(':id')
    one(@Param('id', ParseUUIDPipe) id: string) {
        return this.coursesService.getPublished(id);
    }

    @Roles(UserRole.TEACHER)
    @Post()
    create(@CurrentUser() user: AuthUser, @Body(new ZodValidationPipe(createCourseSchema)) dto: CreateCourseDto) {
        return this.coursesService.create(user, dto);
    }

    @Roles(UserRole.TEACHER, UserRole.ADMIN)
    @Patch(':id')
    update(
        @CurrentUser() user: AuthUser,
        @Param('id', ParseUUIDPipe) id: string,
        @Body(new ZodValidationPipe(updateCourseSchema)) dto: UpdateCourseDto,
    ) {
        return this.coursesService.update(id, user, dto);
    }

}
