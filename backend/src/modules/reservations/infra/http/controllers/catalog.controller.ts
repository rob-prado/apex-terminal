import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../../auth/guards/roles.guard.js';
import { ReservationsQueryService } from '../../database/prisma/queries/reservations-query.service.js';

@ApiTags('Catalog')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class CatalogController {
  constructor(private readonly queryService: ReservationsQueryService) {}

  @Get('slots')
  @ApiOperation({ summary: 'List terminal slots with current availability' })
  async listSlots() {
    const slots = await this.queryService.listSlots();
    return { slots };
  }

  @Get('passengers')
  @ApiOperation({ summary: 'List registered terminal passengers' })
  async listPassengers() {
    const passengers = await this.queryService.listPassengers();
    return { passengers };
  }
}
