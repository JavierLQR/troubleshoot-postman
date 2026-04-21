import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateUserDto } from '../../../modules/users/dto/create-user.dto';

/**
 * DTO seguro para actualización de usuarios
 *
 * PROBLEMA DE SEGURIDAD ANTERIOR:
 * UpdateUserDto extendía PartialType(CreateUserDto) directamente,
 * permitiendo actualizar password e isActive sin restricciones.
 *
 * SOLUCIÓN:
 * OmitType excluye 'password' e 'isActive' del DTO de actualización.
 * - Cambio de password debe hacerse via endpoint dedicado con validación actual
 * - isActive debe ser gestionado solo por admins via endpoint de administración
 */
class UpdateUserBase extends OmitType(CreateUserDto, [
  'password',
  'isActive',
] as const) {}

export class UpdateUserSafeDto extends PartialType(UpdateUserBase) {}
