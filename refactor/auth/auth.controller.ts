import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { RegisterDto } from './dto/register.dto';

/**
 * Controller de autenticación refactorizado
 * 
 * CAMBIOS REALIZADOS:
 * - Eliminado CRUD innecesario de "auth records"
 * - Reemplazado por endpoints semánticos: login, register, refresh, logout
 * - Agregado tipado de respuesta con LoginResponseDto
 * - Agregados códigos de error apropiados
 * 
 * RIESGO DE SEGURIDAD ANTERIOR:
 * Los endpoints GET /auth y GET /auth/:id exponían tokens de autenticación,
 * permitiendo a cualquier atacante listar y potencialmente usar tokens activos.
 */
@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Iniciar sesión',
    description: 'Autentica un usuario con email y contraseña, retorna tokens JWT',
  })
  @ApiResponse({
    status: 200,
    description: 'Autenticación exitosa',
    type: LoginResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Datos de entrada inválidos',
  })
  @ApiResponse({
    status: 401,
    description: 'Credenciales inválidas',
  })
  async login(@Body() dto: LoginDto): Promise<LoginResponseDto> {
    return this.authService.login(dto);
  }

  @Post('register')
  @ApiOperation({
    summary: 'Registrar nuevo usuario',
    description: 'Crea un nuevo usuario y retorna tokens JWT para acceso inmediato',
  })
  @ApiResponse({
    status: 201,
    description: 'Usuario creado y autenticado exitosamente',
    type: LoginResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Datos de entrada inválidos',
  })
  @ApiResponse({
    status: 409,
    description: 'El email ya está registrado',
  })
  async register(@Body() dto: RegisterDto): Promise<LoginResponseDto> {
    return this.authService.register(dto);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Refrescar token de acceso',
    description: 'Genera un nuevo access token usando el refresh token',
  })
  @ApiResponse({
    status: 200,
    description: 'Nuevo token generado',
    type: LoginResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Refresh token inválido o expirado',
  })
  async refreshToken(@Body('refreshToken') token: string): Promise<LoginResponseDto> {
    return this.authService.refreshToken(token);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cerrar sesión',
    description: 'Invalida el refresh token del usuario',
  })
  @ApiResponse({
    status: 200,
    description: 'Sesión cerrada exitosamente',
  })
  async logout(@Body('refreshToken') token: string): Promise<{ message: string }> {
    return this.authService.logout(token);
  }
}
