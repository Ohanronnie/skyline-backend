import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ShipmentsService } from './shipments.service';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentDto } from './dto/update-shipment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { CurrentOrganization } from '../auth/organization.decorator';
import { LocationFilterService } from '../auth/location-filter.service';
import type { UserContext } from '../auth/location-filter.service';
import { Organization } from '../user/users.schema';

@UseGuards(JwtAuthGuard)
@Controller('shipments')
export class ShipmentsController {
  constructor(
    private readonly shipmentsService: ShipmentsService,
    private readonly locationFilter: LocationFilterService,
  ) {}

  @Get()
  async findAll(
    @CurrentOrganization() organization: Organization,
    @CurrentUser() user: UserContext,
  ) {
    // Location-based filtering
    const warehouseIds =
      await this.locationFilter.getAccessibleWarehouseIds(user);
    return this.shipmentsService.findAll(organization, warehouseIds);
  }

  @Post()
  async create(
    @Body() dto: CreateShipmentDto,
    @CurrentOrganization() organization: Organization,
  ) {
    return this.shipmentsService.create(dto, organization);
  }

  @Get('search')
  async search(
    @Query('q') q: string,
    @CurrentOrganization() organization: Organization,
  ) {
    return this.shipmentsService.search(q ?? '', organization);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @CurrentOrganization() organization: Organization,
  ) {
    return this.shipmentsService.findOne(id, organization);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateShipmentDto,
    @CurrentOrganization() organization: Organization,
  ) {
    return this.shipmentsService.update(id, dto, organization);
  }
}
