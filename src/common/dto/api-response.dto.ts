import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Wrapper estándar para todas las respuestas de la API
 *
 * BENEFICIOS:
 * - Consistencia en todas las respuestas
 * - Facilita manejo de errores en frontend
 * - Soporte para paginación via meta
 * - Estructura predecible para SDKs generados
 */
export class ApiResponseDto<T> {
  @ApiProperty({
    description: 'Indica si la operación fue exitosa',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'Datos de la respuesta',
  })
  data: T;

  @ApiPropertyOptional({
    description: 'Metadatos adicionales (paginación, etc.)',
  })
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };

  @ApiPropertyOptional({
    description: 'Información de error cuando success es false',
    type: 'object',
    properties: {
      code: { type: 'string' },
      message: { type: 'string' },
      details: { type: 'object', additionalProperties: true },
    },
  })
  error?: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}
