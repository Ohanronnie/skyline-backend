import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Container, ContainerDocument } from './containers.schema';
import { CreateContainerDto } from './dto/create-container.dto';
import { UpdateContainerDto } from './dto/update-container.dto';
import {
  Shipment,
  ShipmentDocument,
  ShipmentStatus,
} from '../shipments/shipments.schema';
import { LoadShipmentsDto } from './dto/load-shipments.dto';

@Injectable()
export class ContainersService {
  constructor(
    @InjectModel(Container.name)
    private readonly containerModel: Model<ContainerDocument>,
    @InjectModel(Shipment.name)
    private readonly shipmentModel: Model<ShipmentDocument>,
  ) {}

  async create(dto: CreateContainerDto): Promise<ContainerDocument> {
    const doc = new this.containerModel(dto);
    return doc.save();
  }

  async findAll(): Promise<ContainerDocument[]> {
    return this.containerModel.find().exec();
  }

  async findOne(id: string): Promise<ContainerDocument> {
    const found = await this.containerModel.findById(id).exec();
    if (!found) throw new NotFoundException('Container not found');
    return found;
  }

  async update(
    id: string,
    dto: UpdateContainerDto,
  ): Promise<ContainerDocument> {
    const updated = await this.containerModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true })
      .exec();
    if (!updated) throw new NotFoundException('Container not found');
    return updated;
  }

  async loadShipments(containerId: string, dto: LoadShipmentsDto) {
    const container = await this.findOne(containerId);
    const shipments = await this.shipmentModel
      .find({ _id: { $in: dto.shipmentIds } })
      .exec();

    if (shipments.length !== dto.shipmentIds.length) {
      throw new BadRequestException('One or more shipments not found');
    }

    await this.shipmentModel.updateMany(
      { _id: { $in: dto.shipmentIds } },
      { $set: { containerId: container._id, status: ShipmentStatus.LOADED } },
    );

    return { loadedCount: shipments.length };
  }

  async listShipments(containerId: string) {
    await this.findOne(containerId);
    return this.shipmentModel.find({ containerId }).exec();
  }
}
