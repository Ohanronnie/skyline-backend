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
import { LocationFilterService } from '../auth/location-filter.service';
import type { UserContext } from '../auth/location-filter.service';

@UseGuards(JwtAuthGuard)
@Controller('shipments')
export class ShipmentsController {
  constructor(
    private readonly shipmentsService: ShipmentsService,
    private readonly locationFilter: LocationFilterService,
  ) {}

  @Get()
  async findAll(@CurrentUser() user: UserContext) {
    // Location-based filtering
    const warehouseIds =
      await this.locationFilter.getAccessibleWarehouseIds(user);
    return this.shipmentsService.findAll(warehouseIds);
  }

  @Post()
  async create(@Body() dto: CreateShipmentDto) {
    return this.shipmentsService.create(dto);
  }

  @Get('search')
  async search(@Query('q') q: string) {
    return this.shipmentsService.search(q ?? '');
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.shipmentsService.findOne(id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateShipmentDto) {
    return this.shipmentsService.update(id, dto);
  }
}
