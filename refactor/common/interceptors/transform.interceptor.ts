import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponseDto } from '../dto/api-response.dto';

/**
 * Interceptor que transforma todas las respuestas al formato ApiResponseDto
 *
 * USO:
 * Aplicar globalmente en main.ts:
 * app.useGlobalInterceptors(new TransformInterceptor());
 */
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ApiResponseDto<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponseDto<T>> {
    return next.handle().pipe(
      map((data) => {
        // Si ya es ApiResponseDto, no transformar
        if (data && typeof data === 'object' && 'success' in data) {
          return data as ApiResponseDto<T>;
        }

        // Extraer meta si viene en la respuesta
        const meta =
          data && typeof data === 'object' && 'meta' in data
            ? (data as any).meta
            : undefined;

        const cleanData =
          data && typeof data === 'object' && 'meta' in data
            ? (data as any).data
            : data;

        return {
          success: true,
          data: cleanData,
          meta,
        };
      }),
    );
  }
}
