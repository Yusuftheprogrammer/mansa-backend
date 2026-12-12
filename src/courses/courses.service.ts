import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from './entities/course.entity.js';
import { AuthUser } from '../auth/typs/auth.type.js';
import { CreateCourseDto, ListCoursesDto, UpdateCourseDto } from './schemas/course.schema.js';
import { UserRole } from '../users/entities/users.entity.js';

const SORT_COLUMNS = {
    createdAt: 'c.createdAt',
    pricePiasters: 'c.pricePiasters',
    title: 'c.title',
} as const;

@Injectable()
export class CoursesService {
    constructor(@InjectRepository(Course) private readonly courses: Repository<Course>) { };


    create(user: AuthUser, dto: CreateCourseDto) {
        return this.courses.save(
            this.courses.create({ ...dto, teacherId: user.id }),
        )
    };

    async list(q: ListCoursesDto, scope: { onlyPublished: boolean, teacherId?: string }) {
        const qb = this.courses.createQueryBuilder('c')
            .leftJoin('c.teacher', 't')
            .leftJoin('t.teacherProfile', 'tp')
            .select([
                'c.id', 'c.title', 'c.description', 'c.pricePiasters', 'c.isPublished', 'c.createdAt',
                't.id', 'tp.fullName', 'tp.nickname'
            ]);

        if (scope.onlyPublished) qb.andWhere('c.isPublished = true');
        const teacherId = scope.teacherId ?? q.teacherId;
        if (teacherId) qb.andWhere('c.teacherId = :teacherId', { teacherId });

        if (q.search) {
            const s = `%${q.search.replace(/[%_\\]/g, '\\$&')}%`;
            qb.andWhere('(c.title ILIKE :s OR c.description ILIKE :s)', { s });
        }
        if (q.minPrice !== undefined) qb.andWhere('c.pricePiasters >= :minPrice', { minPrice: q.minPrice });
        if (q.maxPrice !== undefined) qb.andWhere('c.pricePiasters <= :maxPrice', { maxPrice: q.maxPrice });
        if (q.isFree !== undefined) qb.andWhere(q.isFree ? 'c.pricePiasters = 0' : 'c.pricePiasters > 0');

        qb.orderBy(SORT_COLUMNS[q.sortBy], q.order === 'asc' ? 'ASC' : 'DESC')
            .addOrderBy('c.id', 'ASC')
            .skip((q.page - 1) * q.limit)
            .take(q.limit);

        const [items, total] = await qb.getManyAndCount();
        return { items, meta: { page: q.page, limit: q.limit, total, totalPages: Math.ceil(total / q.limit) } };
    }

    async getPublished(id: string) {
        const course = await this.courses.findOne({ where: { id, isPublished: true } });
        if (!course) throw new NotFoundException({ code: 'COURSE_NOT_FOUND' });
        return course;
    }

    async getManaged(id: string, user: AuthUser) {
        const where = user.role === UserRole.ADMIN ? { id } : { id, teacherId: user.id };
        const course = await this.courses.findOne({ where });
        if (!course) throw new NotFoundException({ code: 'COURSE_NOT_FOUND' });
        return course;
    }

    async update(id: string, user: AuthUser, dto: UpdateCourseDto) {
        const course = await this.getManaged(id, user);
        this.courses.merge(course, dto);
        return this.courses.save(course);
    }

}
