import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole, Organization } from '../user/users.schema';
import { CreateDocumentDto } from './dto/create-document.dto';
import { CurrentOrganization } from '../auth/organization.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get()
  async findAll(@CurrentOrganization() organization: Organization) {
    return this.documentsService.findAll(organization);
  }

  @Post()
  async create(
    @Body() dto: CreateDocumentDto,
    @CurrentOrganization() organization: Organization,
  ) {
    return this.documentsService.create(dto, organization);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @CurrentOrganization() organization: Organization,
  ) {
    return this.documentsService.findOne(id, organization);
  }

  @Roles(UserRole.ADMIN)
  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @CurrentOrganization() organization: Organization,
  ) {
    return this.documentsService.remove(id, organization);
  }

  @Get('shipment/:id')
  async forShipment(
    @Param('id') id: string,
    @CurrentOrganization() organization: Organization,
  ) {
    return this.documentsService.forShipment(id, organization);
  }
}
