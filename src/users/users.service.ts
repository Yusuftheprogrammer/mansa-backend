import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { ListUsersDto } from './schemas/list-users.schema.js';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User, UserRole } from './entities/users.entity.js';
import { normalizeEgyptPhone } from '../common/phone.js';
import * as argon2 from 'argon2';
import type { CreateUserDto, UpdateUserDto } from './schemas/create-user.schema.js';
import { StudentProfile } from './entities/student-profile.entity.js';
import { TeacherProfile } from './entities/teacher-profile.entity.js';

const SORT_COLUMNS = { createdAt: 'u.createdAt', phone: 'u.phone' } as const;

@Injectable()
export class UsersService {

    constructor(
        @InjectRepository(User) private readonly users: Repository<User>,
        private readonly dataSource: DataSource
    ) { }

    async getAll(q: ListUsersDto) {
        const qb = this.users
            .createQueryBuilder('u')
            .leftJoin('u.studentProfile', 'sp')
            .select([
                'u.id', 'u.phone', 'u.email', 'u.role', 'u.isActive', 'u.createdAt',
                'sp.id', 'sp.fullName', 'sp.gradeLevel'
            ]);

        if (q.search) {
            const phone = normalizeEgyptPhone(q.search);

            if (phone) {
                qb.andWhere('u.phone = :phone', { phone });
            } else {
                const s = `%${q.search.replace(/[%_\\]/g, '\\$&')}%`;
                qb.andWhere('(u.phone ILIKE :s OR sp.fullName ILIKE :s)', { s });
            }
        }


        if (q.role) qb.andWhere('u.role = :role', { role: q.role });
        if (q.isActive !== undefined) qb.andWhere('u.isActive = :isActive', { isActive: q.isActive });

        qb.orderBy(SORT_COLUMNS[q.sortBy], q.order === 'asc' ? 'ASC' : 'DESC')
            .addOrderBy('u.id', 'ASC')
            .skip((q.page - 1) * q.limit)
            .take(q.limit);

        const [items, total] = await qb.getManyAndCount();

        return {
            items,
            meta: { page: q.page, limit: q.limit, total, totalPages: Math.ceil(total / q.limit) }
        }

    }

    async create(dto: CreateUserDto) {


        if (!dto.email?.trim()) {
            throw new BadRequestException({
                code: 'EMAIL_REQUIRED',
            });
        }

        const passwordHash = await argon2.hash(dto.password);



        try {
            return await this.dataSource.transaction(async (em) => {
                const user = await em.save(
                    em.create(User, {
                        phone: dto.phone,
                        email: dto.email,
                        passwordHash,
                        role: dto.role
                    })
                )




                if (dto.role === UserRole.STUDENT) {
                    await em.save(
                        em.create(StudentProfile, {
                            user,
                            fullName: dto.fullName,
                            gradeLevel: dto.gradeLevel,
                            parentPhone: dto.parentPhone,
                        })
                    )
                }

                if (dto.role === UserRole.TEACHER) {
                    await em.save(
                        em.create(TeacherProfile, { user, fullName: dto.fullName, nickname: dto.nickname ?? null }),
                    );
                }

                return { id: user.id, phone: user.phone, role: user.role };

            });


        } catch (err) {
            const dbError = err as {
                driverError?: {
                    code?: string;
                    constraint?: string;
                };
            };

            if (dbError.driverError?.code === '23505') {
                if (dbError.driverError.constraint === 'UQ_users_email') {
                    throw new ConflictException({ code: 'EMAIL_TAKEN' });
                }

                if (dbError.driverError.constraint === 'UQ_users_phone') {
                    throw new ConflictException({ code: 'PHONE_TAKEN' });
                }

                throw new ConflictException({ code: 'DUPLICATE_VALUE' });
            }
        }

    }

    async getOne(param: { id: string }) {
        const user = await this.users.findOne({ where: { id: param.id } });
        if (!user) throw new NotFoundException({ code: 'USER_NOT_FOUND' });
        return user;
    }

    async update(param: { id: string }, dto: UpdateUserDto) {
        try {
            return await this.dataSource.transaction(async (em) => {
                const users = em.getRepository(User);
                const profiles = em.getRepository(StudentProfile);

                const user = await users.findOne({
                    where: { id: param.id },
                });

                if (!user) {
                    throw new NotFoundException({ code: 'USER_NOT_FOUND' });
                }

                // Update user fields
                const userUpdate: Partial<User> = {};

                if (dto.email !== undefined) {
                    userUpdate.email = dto.email;
                }

                if (dto.phone !== undefined) {
                    userUpdate.phone = dto.phone;
                }

                if (dto.role !== undefined) {
                    userUpdate.role = dto.role;
                }

                if (dto.isActive !== undefined) {
                    userUpdate.isActive = dto.isActive;
                }

                if (dto.password !== undefined) {
                    userUpdate.passwordHash = await argon2.hash(dto.password);
                }

                users.merge(user, userUpdate);

                if (Object.keys(userUpdate).length > 0) {
                    await users.save(user);
                }

                // Update student profile only if profile fields are provided
                const hasProfileFields =
                    dto.fullName !== undefined ||
                    dto.gradeLevel !== undefined ||
                    dto.parentPhone !== undefined;

                if (hasProfileFields) {
                    if (user.role !== UserRole.STUDENT) {
                        throw new ConflictException({
                            code: 'NOT_A_STUDENT',
                        });
                    }

                    const profile = await profiles.findOne({
                        where: { user: { id: user.id } },
                    });

                    if (!profile) {
                        throw new NotFoundException({
                            code: 'PROFILE_NOT_FOUND',
                        });
                    }

                    profiles.merge(profile, {
                        ...(dto.fullName !== undefined && {
                            fullName: dto.fullName,
                        }),
                        ...(dto.gradeLevel !== undefined && {
                            gradeLevel: dto.gradeLevel,
                        }),
                        ...(dto.parentPhone !== undefined && {
                            parentPhone: dto.parentPhone,
                        }),
                    });

                    await profiles.save(profile);
                }

                return {
                    id: user.id,
                    phone: user.phone,
                    email: user.email,
                    role: user.role,
                    isActive: user.isActive,
                };
            });
        } catch (err) {
            if (
                (err as { driverError?: { code?: string } })
                    .driverError?.code === '23505'
            ) {
                throw new ConflictException({
                    code: 'DUPLICATE_VALUE',
                });
            }

            throw err;
        }
    }

    async delete(param: { id: string }) {
        const user = await this.users.findOne({ where: { id: param.id } });
        if (!user) throw new NotFoundException({ code: 'USER_NOT_FOUND' });
        await this.users.update(
            { id: param.id },
            { isActive: false },
        );

        return {
            message: 'common.USER_DELETED',
            id: user.id,
        };
    }

}
