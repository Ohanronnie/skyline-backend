import { IsEnum, IsOptional, IsString } from 'class-validator';
import { WarehouseLocation } from '../warehouses.schema';

export class CreateWarehouseDto {
  @IsString()
  name: string;

  @IsEnum(WarehouseLocation)
  location: WarehouseLocation;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  contactPerson?: string;

  @IsOptional()
  @IsString()
  phone?: string;
}
