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
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';

@ApiTags('Subscriptions')
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Post()
  @ApiOperation({
    summary: 'Crear una nueva suscripción',
    description: 'Crea una nueva suscripción asociando un usuario a un plan',
  })
  @ApiBody({
    type: CreateSubscriptionDto,
    description: 'Datos de la suscripción a crear',
  })
  @ApiResponse({
    status: 201,
    description: 'Suscripción creada exitosamente',
    schema: {
      example: {
        id: 1,
        userId: 'usr_abc123',
        planId: 'plan_pro_001',
        status: 'ACTIVE',
        startDate: '2026-04-21T00:00:00.000Z',
        endDate: '2026-05-21T00:00:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Datos de entrada inválidos',
  })
  create(@Body() createSubscriptionDto: CreateSubscriptionDto) {
    return this.subscriptionsService.create(createSubscriptionDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Obtener todas las suscripciones',
    description: 'Retorna una lista de todas las suscripciones registradas',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de suscripciones retornada exitosamente',
    schema: {
      example: [
        {
          id: 1,
          userId: 'usr_abc123',
          planId: 'plan_pro_001',
          status: 'ACTIVE',
          startDate: '2026-04-21T00:00:00.000Z',
          endDate: '2026-05-21T00:00:00.000Z',
        },
      ],
    },
  })
  findAll() {
    return this.subscriptionsService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Obtener suscripción por ID',
    description:
      'Retorna una suscripción específica por su identificador único',
  })
  @ApiParam({
    name: 'id',
    type: 'number',
    description: 'ID de la suscripción',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Suscripción encontrada',
    schema: {
      example: {
        id: 1,
        userId: 'usr_abc123',
        planId: 'plan_pro_001',
        status: 'ACTIVE',
        startDate: '2026-04-21T00:00:00.000Z',
        endDate: '2026-05-21T00:00:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Suscripción no encontrada',
  })
  findOne(@Param('id') id: string) {
    return this.subscriptionsService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Actualizar suscripción',
    description: 'Actualiza parcialmente una suscripción por su ID',
  })
  @ApiParam({
    name: 'id',
    type: 'number',
    description: 'ID de la suscripción a actualizar',
    example: 1,
  })
  @ApiBody({
    type: UpdateSubscriptionDto,
    description: 'Datos a actualizar (parcial)',
  })
  @ApiResponse({
    status: 200,
    description: 'Suscripción actualizada exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Suscripción no encontrada',
  })
  update(
    @Param('id') id: string,
    @Body() updateSubscriptionDto: UpdateSubscriptionDto,
  ) {
    return this.subscriptionsService.update(+id, updateSubscriptionDto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Eliminar suscripción',
    description: 'Elimina una suscripción por su ID',
  })
  @ApiParam({
    name: 'id',
    type: 'number',
    description: 'ID de la suscripción a eliminar',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Suscripción eliminada exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Suscripción no encontrada',
  })
  remove(@Param('id') id: string) {
    return this.subscriptionsService.remove(+id);
  }
}
