import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../../../../auth/decorators/roles.decorator.js';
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
  @ApiOperation({ summary: 'List upcoming terminal slots with current availability' })
  async listSlots() {
    const slots = await this.queryService.listSlots();
    return { slots };
  }

  @Get('passengers')
  @Roles('ADMIN', 'AGENT')
  @ApiOperation({ summary: 'List registered terminal passengers' })
  @ApiResponse({ status: 403, description: 'Forbidden for VIEWER role' })
  async listPassengers() {
    const passengers = await this.queryService.listPassengers();
    return { passengers };
  }
}
