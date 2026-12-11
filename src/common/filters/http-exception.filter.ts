import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from "@nestjs/common";
import { Response } from "express";
import { I18nContext, I18nService } from "nestjs-i18n";



@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger(AllExceptionsFilter.name);

    constructor(private readonly i18n: I18nService) { }

    catch(exception: unknown, host: ArgumentsHost) {
        const res = host.switchToHttp().getResponse<Response>();
        const lang = I18nContext.current(host)?.lang;

        const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
        const body = exception instanceof HttpException ? exception.getResponse() : {};
        const payload = typeof body === 'string' ? { message: body } : (body as Record<string, unknown>);

        if (status >= 500) {
            this.logger.error(exception instanceof Error ? exception.stack : String(exception));
        }

        const code =
            (payload.code as string | undefined) ??
            (status === 401 ? 'UNAUTHORIZED' : status === 403 ? 'FORBIDDEN' : status >= 500 ? 'INTERNAL' : undefined);

        const message = code
            ? this.i18n.t(`errors.${code}`, { lang, defaultValue: String(payload.message ?? code) })
            : String(payload.message ?? 'Error');

        res.status(status).json({ statusCode: status, code, message, errors: payload.errors });
    }

}