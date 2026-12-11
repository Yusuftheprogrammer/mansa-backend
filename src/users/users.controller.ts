import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { type ListUsersDto, listUsersSchema } from './schemas/list-users.schema.js';
import { Public } from '../auth/decorators/auth.decorator.js';
import { type CreateUserDto, createUserSchema, type UpdateUserDto, updateUserSchema } from './schemas/create-user.schema.js';

@Controller('users')
export class UsersController {

    constructor (private readonly usersService: UsersService) {}

    @Public()
    @Get()
    getAll(@Query(new ZodValidationPipe(listUsersSchema)) q: ListUsersDto) {
        return this.usersService.getAll(q);
    }

    @Public()
    @Post()
    create(@Body(new ZodValidationPipe(createUserSchema)) dto: CreateUserDto) {
        return this.usersService.create(dto);
    }

    @Public()
    @Get(':id')
    getOne(@Param() param: { id: string }) {
        return this.usersService.getOne(param);
    }

    @Public()
    @Patch(':id')
    update(@Param() param: { id: string }, @Body(new ZodValidationPipe(updateUserSchema)) dto: UpdateUserDto) {
        return this.usersService.update(param, dto);
    }

    @Delete()
    delete(@Param() param: { id: string }) {
        return this.usersService.delete(param);
    }

}
