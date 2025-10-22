import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ContainerDocument = HydratedDocument<Container>;

export enum ContainerStatus {
  REGISTERED = 'registered',
  LOADING = 'loading',
  LOADED = 'loaded',
  IN_TRANSIT = 'in_transit',
  ARRIVED = 'arrived',
  UNLOADED = 'unloaded',
}

@Schema({ timestamps: true })
export class Container {
  @Prop({ required: true })
  containerNumber: string; // ISO 6346

  @Prop()
  sizeType?: string;

  @Prop()
  vesselName?: string;

  @Prop({
    type: String,
    enum: Object.values(ContainerStatus),
    default: ContainerStatus.REGISTERED,
  })
  status: ContainerStatus;

  @Prop()
  departureDate?: Date;

  @Prop()
  etaGhana?: Date;

  @Prop()
  arrivalDate?: Date;

  @Prop()
  currentLocation?: string;
}

export const ContainerSchema = SchemaFactory.createForClass(Container);
