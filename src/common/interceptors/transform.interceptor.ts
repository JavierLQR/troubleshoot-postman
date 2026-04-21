import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponseDto } from '../dto/api-response.dto';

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
      map((data: T) => {
        if (data && typeof data === 'object' && 'success' in data)
          return data as unknown as ApiResponseDto<T>;

        const meta =
          data && typeof data === 'object' && 'meta' in data
            ? (data as { meta?: unknown }).meta
            : undefined;

        const cleanData =
          data && typeof data === 'object' && 'meta' in data
            ? (data as { data?: T }).data
            : data;

        return {
          success: true,
          data: cleanData!,
          meta,
        } as ApiResponseDto<T>;
      }),
    );
  }
}
