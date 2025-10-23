import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, FilterQuery } from 'mongoose';
import { Shipment, ShipmentDocument } from './shipments.schema';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentDto } from './dto/update-shipment.dto';
import { Organization } from '../user/users.schema';

@Injectable()
export class ShipmentsService {
  constructor(
    @InjectModel(Shipment.name)
    private readonly shipmentModel: Model<ShipmentDocument>,
  ) {}

  async create(
    dto: CreateShipmentDto,
    organization: Organization,
  ): Promise<ShipmentDocument> {
    const doc = new this.shipmentModel({ ...dto, organization });
    return doc.save();
  }

  async findAll(
    organization: Organization,
    warehouseIds?: string[],
  ): Promise<ShipmentDocument[]> {
    const baseFilter: FilterQuery<ShipmentDocument> = { organization };
    if (warehouseIds && warehouseIds.length > 0) {
      return this.shipmentModel
        .find({
          ...baseFilter,
          $or: [
            { originWarehouseId: { $in: warehouseIds } },
            { currentWarehouseId: { $in: warehouseIds } },
          ],
        })
        .exec();
    }
    return this.shipmentModel.find(baseFilter).exec();
  }

  async findOne(
    id: string,
    organization: Organization,
  ): Promise<ShipmentDocument> {
    const found = await this.shipmentModel
      .findOne({ _id: id, organization })
      .exec();
    if (!found) throw new NotFoundException('Shipment not found');
    return found;
  }

  async update(
    id: string,
    dto: UpdateShipmentDto,
    organization: Organization,
  ): Promise<ShipmentDocument> {
    const updated = await this.shipmentModel
      .findOneAndUpdate({ _id: id, organization }, { $set: dto }, { new: true })
      .exec();
    if (!updated) throw new NotFoundException('Shipment not found');
    return updated;
  }

  async search(
    query: string,
    organization: Organization,
  ): Promise<ShipmentDocument[]> {
    // Sanitize input to prevent ReDoS attacks
    const sanitized = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const filter: FilterQuery<ShipmentDocument> = {
      organization,
      $or: [
        { trackingNumber: { $regex: sanitized, $options: 'i' } },
        { description: { $regex: sanitized, $options: 'i' } },
      ],
    };
    return this.shipmentModel.find(filter).exec();
  }
}
