import { SetMetadata } from '@nestjs/common';

/**
 * Decorador para marcar endpoints como públicos
 * 
 * USO:
 * @Public()
 * @Post('login')
 * login() {}
 */
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
