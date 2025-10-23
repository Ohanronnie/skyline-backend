import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { Organization } from '../user/users.schema';

export type CustomerDocument = HydratedDocument<Customer>;

export enum CustomerType {
  SUPPLIER = 'supplier',
  BUYER = 'buyer',
}

export enum CustomerLocation {
  CHINA = 'china',
  GHANA = 'ghana',
}

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Customer {
  @Prop({
    type: String,
    enum: Object.values(Organization),
    required: true,
    index: true,
  })
  organization: Organization;

  @Prop({ required: true })
  name: string;

  @Prop({ type: String, enum: Object.values(CustomerType), required: true })
  type: CustomerType;

  @Prop()
  email?: string;

  @Prop()
  phone?: string;

  @Prop()
  address?: string;

  @Prop({ type: String, enum: Object.values(CustomerLocation), required: true })
  location: CustomerLocation;

  @Prop()
  paymentTerms?: string;

  @Prop()
  notes?: string;
}

export const CustomerSchema = SchemaFactory.createForClass(Customer);
