import { BadRequestException, PipeTransform } from '@nestjs/common';
import { I18nContext } from 'nestjs-i18n';
import { z, type ZodType } from 'zod';

export class ZodValidationPipe<T extends ZodType> implements PipeTransform {
    constructor(private readonly schema: T) { }

    transform(value: unknown): z.output<T> {
        const result = this.schema.safeParse(value);
        if (!result.success) {
            throw new BadRequestException({
                code: 'VALIDATION_FAILED',
                errors: result.error.issues.map((i) => ({
                    path: i.path.join('.'),
                    message: i.message.startsWith('validation.')
                        ? (I18nContext.current()?.t(i.message as never) ?? i.message)
                        : i.message,
                })),
            });
        }
        return result.data;
    }
};