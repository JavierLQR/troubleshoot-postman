import {
  IsString,
  IsNumber,
  IsNotEmpty,
  IsArray,
  IsOptional,
  IsBoolean,
  IsEnum,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Enum para intervalos de facturación
 * ANTES: string sin validación
 * DESPUÉS: Enum validado con @IsEnum
 */
export enum BillingInterval {
  MONTH = 'month',
  YEAR = 'year',
  QUARTER = 'quarter',
}

export class CreatePlanDto {
  @ApiProperty({
    description: 'Nombre del plan',
    example: 'Pro Plan',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Descripción del plan',
    example: 'Full access to all premium features',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: 'Precio del plan',
    example: 29.99,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({
    description: 'Intervalo de facturación',
    enum: BillingInterval,
    example: BillingInterval.MONTH,
  })
  @IsEnum(BillingInterval, {
    message: 'El intervalo debe ser month, year o quarter',
  })
  interval: BillingInterval;

  @ApiPropertyOptional({
    description: 'Lista de características incluidas en el plan',
    example: ['Unlimited projects', 'Priority support', 'API access'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  features?: string[];

  @ApiPropertyOptional({
    description: 'Indica si el plan está activo',
    example: true,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
