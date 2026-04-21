import { CreateUserDto } from '../../src/modules/users/dto/create-user.dto';

/**
 * Factory para generar datos de usuarios de prueba
 *
 * USO:
 * const user = UserFactory.create({ firstName: 'Custom' });
 * const users = UserFactory.createMany(5);
 */
export class UserFactory {
  /**
   * Crea un DTO de usuario válido
   */
  static create(overrides: Partial<CreateUserDto> = {}): CreateUserDto {
    const timestamp = Date.now();
    return {
      firstName: 'Test',
      lastName: 'User',
      email: `test.${timestamp}@example.com`,
      password: 'SecurePass123!',
      isActive: true,
      ...overrides,
    };
  }

  /**
   * Crea múltiples usuarios con emails únicos
   */
  static createMany(
    count: number,
    overrides: Partial<CreateUserDto> = {},
  ): CreateUserDto[] {
    return Array.from({ length: count }, (_, i) =>
      this.create({
        ...overrides,
        email: `test.${Date.now()}.${i}@example.com`,
      }),
    );
  }

  /**
   * Crea un DTO con datos inválidos para tests de error
   */
  static createInvalid(): Record<string, unknown> {
    return {
      firstName: '',
      lastName: '',
      email: 'not-an-email',
      password: '123',
    };
  }

  /**
   * Crea un DTO incompleto para tests de validación
   */
  static createIncomplete(): Partial<CreateUserDto> {
    return {
      firstName: 'Test',
      // Falta: lastName, email, password
    };
  }
}
