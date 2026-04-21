import { CreateProductDto } from '../../src/modules/products/dto/create-product.dto';

/**
 * Factory para generar datos de productos de prueba
 */
export class ProductFactory {
  /**
   * Crea un DTO de producto válido
   */
  static create(overrides: Partial<CreateProductDto> = {}): CreateProductDto {
    const timestamp = Date.now();
    return {
      name: 'Test Product',
      description: 'A test product description',
      price: 99.99,
      stock: 100,
      sku: `SKU-${timestamp}`,
      ...overrides,
    };
  }

  /**
   * Crea múltiples productos con SKUs únicos
   */
  static createMany(
    count: number,
    overrides: Partial<CreateProductDto> = {},
  ): CreateProductDto[] {
    return Array.from({ length: count }, (_, i) =>
      this.create({
        ...overrides,
        sku: `SKU-${Date.now()}-${i}`,
      }),
    );
  }

  /**
   * Crea un DTO con datos inválidos para tests de error
   */
  static createInvalid(): Record<string, unknown> {
    return {
      name: '',
      price: -10,
      stock: -5,
      sku: '',
    };
  }

  /**
   * Crea un DTO con precio inválido
   */
  static createWithNegativePrice(): CreateProductDto {
    return {
      ...this.create(),
      price: -50,
    };
  }

  /**
   * Crea un DTO con stock inválido
   */
  static createWithNegativeStock(): CreateProductDto {
    return {
      ...this.create(),
      stock: -10,
    };
  }
}
