import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Organization } from '../user/users.schema';

export type ShipmentDocument = HydratedDocument<Shipment>;

export enum ShipmentStatus {
  RECEIVED = 'received',
  INSPECTED = 'inspected',
  LOADED = 'loaded',
  IN_TRANSIT = 'in_transit',
  ARRIVED_GHANA = 'arrived_ghana',
  DELIVERED = 'delivered',
}

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Shipment {
  @Prop({
    type: String,
    enum: Object.values(Organization),
    required: true,
    index: true,
  })
  organization: Organization;

  @Prop({ required: true })
  trackingNumber: string;

  @Prop({ type: Types.ObjectId, ref: 'Customer', required: false })
  customerId?: string;

  @Prop()
  description?: string;

  @Prop({ type: Number })
  cbm?: number;

  @Prop({
    type: String,
    enum: Object.values(ShipmentStatus),
    default: ShipmentStatus.RECEIVED,
  })
  status: ShipmentStatus;

  @Prop({ type: Types.ObjectId, ref: 'Warehouse' })
  originWarehouseId?: string;

  @Prop({ type: Types.ObjectId, ref: 'Warehouse' })
  currentWarehouseId?: string;

  @Prop({ type: Types.ObjectId, ref: 'Container' })
  containerId?: string;

  @Prop()
  receivedAt?: Date;

  @Prop()
  deliveredAt?: Date;
}

export const ShipmentSchema = SchemaFactory.createForClass(Shipment);
