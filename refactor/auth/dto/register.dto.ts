import { OmitType } from '@nestjs/swagger';
import { CreateUserDto } from '../../../modules/users/dto/create-user.dto';

/**
 * DTO para registro de nuevos usuarios
 * Excluye isActive para evitar que usuarios se auto-activen
 */
export class RegisterDto extends OmitType(CreateUserDto, ['isActive'] as const) {}
