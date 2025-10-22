import {
  IsEnum,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ShipmentStatus } from '../shipments.schema';

export class CreateShipmentDto {
  @IsString()
  trackingNumber: string;

  @IsMongoId()
  customerId: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  weightKg?: number;

  @IsOptional()
  @IsEnum(ShipmentStatus)
  status?: ShipmentStatus;

  @IsOptional()
  @IsMongoId()
  originWarehouseId?: string;

  @IsOptional()
  @IsMongoId()
  currentWarehouseId?: string;

  @IsOptional()
  @IsMongoId()
  containerId?: string;
}
