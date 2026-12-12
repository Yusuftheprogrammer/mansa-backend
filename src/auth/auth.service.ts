import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User, UserRole } from '../users/entities/users.entity.js';
import { JwtService } from '@nestjs/jwt';
import { LoginDto, SignupDto } from './schemas/auth.schema.js';
import * as argon2 from 'argon2';
import { StudentProfile } from '../users/entities/student-profile.entity.js';
import { uniqueViolationCode } from '../common/db-errors.js';

@Injectable()
export class AuthService {

    constructor(
        private readonly dataSource: DataSource,
        @InjectRepository(User) private readonly users: Repository<User>,
        private readonly jwt: JwtService
    ) { }

    async signup(dto: SignupDto) {
        const passwordHash = await argon2.hash(dto.password);

        try {
            const user = await this.dataSource.transaction(async (em) => {


                const user = await em.save(em.create(User, {
                    phone: dto.phone,
                    email: dto.email,
                    passwordHash,
                    role: UserRole.STUDENT
                }));

                await em.save(em.create(StudentProfile, {
                    user,
                    fullName: dto.fullName,
                    gradeLevel: dto.gradeLevel,
                    parentPhone: dto.parentPhone,
                }));

                return user;

            });

            return this.issueToken(user);

        } catch (err) {
            const code = uniqueViolationCode(err);
            if (code) throw new ConflictException({ code });
            throw err;
        }

    }

    async login(dto: LoginDto) {
        const user = await this.users.findOne({ where: { phone: dto.phone }, select: { id: true, role: true, isActive: true, passwordHash: true } });
        const ok = user && (await argon2.verify(user.passwordHash, dto.password));
        if (!user || !ok || !user.isActive) {
            throw new UnauthorizedException({ code: 'INVALID_CREDENTIALS', message: 'Invalid phone or password' });
        }
        return this.issueToken(user);
    }

    private async issueToken(user: User) {
        const accessToken = await this.jwt.signAsync({ sub: user.id, role: user.role });
        return { accessToken, user: { id: user.id, role: user.role } };
    }

}
