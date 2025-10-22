import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { WarehousesService } from './warehouses.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../user/users.schema';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('warehouses')
export class WarehousesController {
  constructor(private readonly warehousesService: WarehousesService) {}

  @Get()
  async findAll() {
    return this.warehousesService.findAll();
  }

  @Roles(UserRole.ADMIN)
  @Post()
  async create(@Body() dto: CreateWarehouseDto) {
    return this.warehousesService.create(dto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.warehousesService.findOne(id);
  }

  @Get(':id/inventory')
  async inventory(@Param('id') id: string) {
    return this.warehousesService.inventory(id);
  }
}
