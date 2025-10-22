import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Warehouse, WarehouseDocument } from './warehouses.schema';
import { Shipment, ShipmentDocument } from '../shipments/shipments.schema';

@Injectable()
export class WarehousesService {
  constructor(
    @InjectModel(Warehouse.name)
    private readonly warehouseModel: Model<WarehouseDocument>,
    @InjectModel(Shipment.name)
    private readonly shipmentModel: Model<ShipmentDocument>,
  ) {}

  async create(data: Partial<Warehouse>): Promise<WarehouseDocument> {
    const doc = new this.warehouseModel(data);
    return doc.save();
  }

  async findAll(): Promise<WarehouseDocument[]> {
    return this.warehouseModel.find().exec();
  }

  async findOne(id: string): Promise<WarehouseDocument> {
    const found = await this.warehouseModel.findById(id).exec();
    if (!found) throw new NotFoundException('Warehouse not found');
    return found;
  }

  async inventory(id: string) {
    await this.findOne(id);
    return this.shipmentModel
      .find({ currentWarehouseId: id, containerId: null })
      .exec();
  }
}
