import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, FilterQuery } from 'mongoose';
import { Shipment, ShipmentDocument } from './shipments.schema';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentDto } from './dto/update-shipment.dto';

@Injectable()
export class ShipmentsService {
  constructor(
    @InjectModel(Shipment.name)
    private readonly shipmentModel: Model<ShipmentDocument>,
  ) {}

  async create(dto: CreateShipmentDto): Promise<ShipmentDocument> {
    const doc = new this.shipmentModel(dto);
    return doc.save();
  }

  async findAll(warehouseIds?: string[]): Promise<ShipmentDocument[]> {
    if (warehouseIds && warehouseIds.length > 0) {
      return this.shipmentModel
        .find({
          $or: [
            { originWarehouseId: { $in: warehouseIds } },
            { currentWarehouseId: { $in: warehouseIds } },
          ],
        })
        .exec();
    }
    return this.shipmentModel.find().exec();
  }

  async findOne(id: string): Promise<ShipmentDocument> {
    const found = await this.shipmentModel.findById(id).exec();
    if (!found) throw new NotFoundException('Shipment not found');
    return found;
  }

  async update(id: string, dto: UpdateShipmentDto): Promise<ShipmentDocument> {
    const updated = await this.shipmentModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true })
      .exec();
    if (!updated) throw new NotFoundException('Shipment not found');
    return updated;
  }

  async search(query: string): Promise<ShipmentDocument[]> {
    // Sanitize input to prevent ReDoS attacks
    const sanitized = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const filter: FilterQuery<ShipmentDocument> = {
      $or: [
        { trackingNumber: { $regex: sanitized, $options: 'i' } },
        { description: { $regex: sanitized, $options: 'i' } },
      ],
    };
    return this.shipmentModel.find(filter).exec();
  }
}
