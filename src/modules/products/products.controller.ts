import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiParam,
  ApiResponse,
} from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({
    summary: 'Crear un nuevo producto',
    description:
      'Crea un nuevo producto en el catálogo con nombre, precio, stock y SKU',
  })
  @ApiBody({
    type: CreateProductDto,
    description: 'Datos del producto a crear',
  })
  @ApiResponse({
    status: 201,
    description: 'Producto creado exitosamente',
    schema: {
      example: {
        id: 1,
        name: 'Laptop Pro X',
        description: 'High-performance laptop for developers',
        price: 1299.99,
        stock: 50,
        sku: 'LPX-001',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Datos de entrada inválidos',
  })
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Obtener todos los productos',
    description: 'Retorna una lista de todos los productos del catálogo',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de productos retornada exitosamente',
    schema: {
      example: [
        {
          id: 1,
          name: 'Laptop Pro X',
          description: 'High-performance laptop for developers',
          price: 1299.99,
          stock: 50,
          sku: 'LPX-001',
        },
      ],
    },
  })
  findAll() {
    return this.productsService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Obtener producto por ID',
    description: 'Retorna un producto específico por su identificador único',
  })
  @ApiParam({
    name: 'id',
    type: 'number',
    description: 'ID del producto',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Producto encontrado',
    schema: {
      example: {
        id: 1,
        name: 'Laptop Pro X',
        description: 'High-performance laptop for developers',
        price: 1299.99,
        stock: 50,
        sku: 'LPX-001',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Producto no encontrado',
  })
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Actualizar producto',
    description: 'Actualiza parcialmente un producto por su ID',
  })
  @ApiParam({
    name: 'id',
    type: 'number',
    description: 'ID del producto a actualizar',
    example: 1,
  })
  @ApiBody({
    type: UpdateProductDto,
    description: 'Datos a actualizar (parcial)',
  })
  @ApiResponse({
    status: 200,
    description: 'Producto actualizado exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Producto no encontrado',
  })
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(+id, updateProductDto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Eliminar producto',
    description: 'Elimina un producto por su ID',
  })
  @ApiParam({
    name: 'id',
    type: 'number',
    description: 'ID del producto a eliminar',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Producto eliminado exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Producto no encontrado',
  })
  remove(@Param('id') id: string) {
    return this.productsService.remove(+id);
  }
}
