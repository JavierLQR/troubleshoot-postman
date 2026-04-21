import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  create(createProductDto: CreateProductDto) {
    return {
      message: 'Product created successfully',
      ...createProductDto,
    };
  }

  findAll() {
    return [
      {
        id: 1,
        name: 'Product 1',
        description: 'Description 1',
        price: 10,
        stock: 10,
        sku: 'SKU1',
      },
      {
        id: 2,
        name: 'Product 2',
        description: 'Description 2',
        price: 20,
        stock: 20,
        sku: 'SKU2',
      },
    ];
  }

  findOne(id: number) {
    return {
      id,
      name: 'Product ' + id,
      description: 'Description for product ' + id,
      price: 100,
      stock: 50,
      sku: 'SKU' + id,
    };
  }

  update(id: number, updateProductDto: UpdateProductDto) {
    return {
      message: 'Product updated successfully',
      id,
      ...updateProductDto,
    };
  }

  remove(id: number) {
    return {
      message: 'Product removed successfully',
      id,
    };
  }
}
