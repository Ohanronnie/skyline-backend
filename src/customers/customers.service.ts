import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Customer, CustomerDocument } from './customers.schema';
import { Shipment, ShipmentDocument } from '../shipments/shipments.schema';

@Injectable()
export class CustomersService {
  constructor(
    @InjectModel(Customer.name)
    private readonly customerModel: Model<CustomerDocument>,
    @InjectModel(Shipment.name)
    private readonly shipmentModel: Model<ShipmentDocument>,
  ) {}

  async create(data: Partial<Customer>): Promise<CustomerDocument> {
    const doc = new this.customerModel(data);
    return doc.save();
  }

  async findAll(): Promise<CustomerDocument[]> {
    return this.customerModel.find().exec();
  }

  async findOne(id: string): Promise<CustomerDocument> {
    const found = await this.customerModel.findById(id).exec();
    if (!found) throw new NotFoundException('Customer not found');
    return found;
  }

  async findByEmail(email: string): Promise<CustomerDocument | null> {
    return this.customerModel.findOne({ email: email.toLowerCase() }).exec();
  }

  async update(id: string, data: Partial<Customer>): Promise<CustomerDocument> {
    const updated = await this.customerModel
      .findByIdAndUpdate(id, { $set: data }, { new: true })
      .exec();
    if (!updated) throw new NotFoundException('Customer not found');
    return updated;
  }

  async shipments(id: string): Promise<ShipmentDocument[]> {
    await this.findOne(id);
    return this.shipmentModel.find({ customerId: id }).exec();
  }
}
