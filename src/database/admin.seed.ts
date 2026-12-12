import { z } from "zod"
import * as argon2 from "argon2"
import { phone } from "../common/phone.js";
import { User, UserRole } from "../users/entities/users.entity.js";
import dataSource from "../data-source.js";

const envSchema = z.object({
    ADMIN_PHONE: phone,
    ADMIN_EMAIL: z.string().trim().toLowerCase().pipe(z.email()),
    ADMIN_PASSWORD: z.string().min(12).max(72),
});


async function main() {
    const parsed = envSchema.safeParse(process.env);

    if (!parsed.success) {
        console.error('Invalid seed settings:\n' + z.prettifyError(parsed.error));
        process.exitCode = 1;
        return;
    }

    const { ADMIN_PHONE, ADMIN_EMAIL, ADMIN_PASSWORD } = parsed.data;

    await dataSource.initialize();
    try {
        const users = dataSource.getRepository(User);

        const existing = await users.findOne({
            where: [{ phone: ADMIN_PHONE }, { email: ADMIN_EMAIL }],
        });
        if (existing) {
            console.log(
                existing.role === UserRole.ADMIN
                    ? 'Admin already exists, nothing to do.'
                    : `A ${existing.role} account already uses this phone or email. Not touching it.`,
            );
            return;
        }

        const passwordHash = await argon2.hash(ADMIN_PASSWORD);
        const admin = await users.save(
            users.create({
                phone: ADMIN_PHONE,
                email: ADMIN_EMAIL,
                passwordHash,
                role: UserRole.ADMIN,
                isActive: true,
            }),
        );
        console.log(`Admin created: ${admin.id}`);
    } finally {
        await dataSource.destroy(); // always close the connection, or the process hangs
    }


}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});