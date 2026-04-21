import { IsString, MinLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO dedicado para cambio de contraseña
 *
 * SEGURIDAD:
 * - Requiere contraseña actual (evita cambios por session hijacking)
 * - Validación de fuerza de nueva contraseña
 * - No permite reutilizar la misma contraseña (lógica en service)
 */
export class ChangePasswordDto {
  @ApiProperty({
    description: 'Contraseña actual para verificar identidad',
    example: 'oldPassword123',
  })
  @IsString()
  currentPassword: string;

  @ApiProperty({
    description:
      'Nueva contraseña (mínimo 8 caracteres, debe incluir mayúscula, minúscula, número y especial)',
    example: 'NewSecurePass123!',
    minLength: 8,
  })
  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
    {
      message:
        'La contraseña debe contener al menos una mayúscula, una minúscula, un número y un carácter especial',
    },
  )
  newPassword: string;
}
