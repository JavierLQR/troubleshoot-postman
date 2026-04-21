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
import { PlanService } from './plan.service';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';

@ApiTags('Plans')
@Controller('plans')
export class PlanController {
  constructor(private readonly planService: PlanService) {}

  @Post()
  @ApiOperation({
    summary: 'Crear un nuevo plan',
    description:
      'Crea un nuevo plan de suscripción con sus características y precio',
  })
  @ApiBody({
    type: CreatePlanDto,
    description: 'Datos del plan a crear',
  })
  @ApiResponse({
    status: 201,
    description: 'Plan creado exitosamente',
    schema: {
      example: {
        id: 1,
        name: 'Pro Plan',
        description: 'Full access to all premium features',
        price: 29.99,
        interval: 'month',
        features: ['Unlimited projects', 'Priority support'],
        isActive: true,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Datos de entrada inválidos',
  })
  create(@Body() createPlanDto: CreatePlanDto) {
    return this.planService.create(createPlanDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Obtener todos los planes',
    description:
      'Retorna una lista de todos los planes de suscripción disponibles',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de planes retornada exitosamente',
    schema: {
      example: [
        {
          id: 1,
          name: 'Pro Plan',
          description: 'Full access to all premium features',
          price: 29.99,
          interval: 'month',
          features: ['Unlimited projects', 'Priority support'],
          isActive: true,
        },
      ],
    },
  })
  findAll() {
    return this.planService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Obtener plan por ID',
    description: 'Retorna un plan específico por su identificador único',
  })
  @ApiParam({
    name: 'id',
    type: 'number',
    description: 'ID del plan',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Plan encontrado',
    schema: {
      example: {
        id: 1,
        name: 'Pro Plan',
        description: 'Full access to all premium features',
        price: 29.99,
        interval: 'month',
        features: ['Unlimited projects', 'Priority support'],
        isActive: true,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Plan no encontrado',
  })
  findOne(@Param('id') id: string) {
    return this.planService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Actualizar plan',
    description: 'Actualiza parcialmente un plan por su ID',
  })
  @ApiParam({
    name: 'id',
    type: 'number',
    description: 'ID del plan a actualizar',
    example: 1,
  })
  @ApiBody({
    type: UpdatePlanDto,
    description: 'Datos a actualizar (parcial)',
  })
  @ApiResponse({
    status: 200,
    description: 'Plan actualizado exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Plan no encontrado',
  })
  update(@Param('id') id: string, @Body() updatePlanDto: UpdatePlanDto) {
    return this.planService.update(+id, updatePlanDto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Eliminar plan',
    description: 'Elimina un plan por su ID',
  })
  @ApiParam({
    name: 'id',
    type: 'number',
    description: 'ID del plan a eliminar',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Plan eliminado exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Plan no encontrado',
  })
  remove(@Param('id') id: string) {
    return this.planService.remove(+id);
  }
}
