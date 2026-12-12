import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { type ListUsersDto, listUsersSchema } from './schemas/list-users.schema.js';
import { Public, Roles } from '../auth/decorators/auth.decorator.js';
import { type CreateUserDto, createUserSchema, type UpdateUserDto, updateUserSchema } from './schemas/create-user.schema.js';
import { UserRole } from './entities/users.entity.js';
import { type UuidParamDto, uuidParamSchema } from '../common/schemas/uuid-param.schema.js';

@Controller('users')
export class UsersController {

    constructor(private readonly usersService: UsersService) { }

    @Roles(UserRole.ADMIN)
    @Get()
    getAll(@Query(new ZodValidationPipe(listUsersSchema)) q: ListUsersDto) {
        return this.usersService.getAll(q);
    }

    @Roles(UserRole.ADMIN)
    @Post()
    create(@Body(new ZodValidationPipe(createUserSchema)) dto: CreateUserDto) {
        return this.usersService.create(dto);
    }

    @Roles(UserRole.ADMIN)
    @Get(':id')
    getOne(@Param(new ZodValidationPipe(uuidParamSchema)) param: UuidParamDto) {
        return this.usersService.getOne(param);
    }

    @Roles(UserRole.ADMIN)
    @Patch(':id')
    update(@Param(new ZodValidationPipe(uuidParamSchema)) param: UuidParamDto, @Body(new ZodValidationPipe(updateUserSchema)) dto: UpdateUserDto) {
        return this.usersService.update(param, dto);
    }

    @Roles(UserRole.ADMIN)
    @Delete(':id')
    delete(@Param(new ZodValidationPipe(uuidParamSchema)) param: UuidParamDto) {
        return this.usersService.delete(param);
    }

}
