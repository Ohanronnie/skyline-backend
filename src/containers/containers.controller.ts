import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ContainersService } from './containers.service';
import { CreateContainerDto } from './dto/create-container.dto';
import { UpdateContainerDto } from './dto/update-container.dto';
import { LoadShipmentsDto } from './dto/load-shipments.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../user/users.schema';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('containers')
export class ContainersController {
  constructor(private readonly containersService: ContainersService) {}

  @Get()
  async findAll() {
    return this.containersService.findAll();
  }

  @Roles(UserRole.ADMIN, UserRole.CHINA_STAFF)
  @Post()
  async create(@Body() dto: CreateContainerDto) {
    return this.containersService.create(dto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.containersService.findOne(id);
  }

  @Roles(UserRole.ADMIN, UserRole.CHINA_STAFF)
  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateContainerDto) {
    return this.containersService.update(id, dto);
  }

  @Roles(UserRole.ADMIN, UserRole.CHINA_STAFF)
  @Post(':id/load')
  async load(@Param('id') id: string, @Body() dto: LoadShipmentsDto) {
    return this.containersService.loadShipments(id, dto);
  }

  @Get(':id/shipments')
  async listShipments(@Param('id') id: string) {
    return this.containersService.listShipments(id);
  }
}
